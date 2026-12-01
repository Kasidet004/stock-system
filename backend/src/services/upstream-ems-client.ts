/**
 * Upstream EMS API Client
 * เชื่อมต่อกับระบบ EMS API จริง (https://api.cirrusmarine.site/api/v1/ems)
 * รองรับ Safe Mode (EMS_SYNC_ENABLED) เพื่อป้องกันการส่งข้อมูลทดสอบเข้าไปกวนฐานข้อมูลจริง
 */

export interface UpstreamEmsConfig {
  baseUrl?: string;
  username?: string;
  password?: string;
  syncEnabled?: boolean;
}

export interface UpstreamCreateItemInput {
  description: string;
  partCode: string;
  companyId: string;
  categoryId: string;
  unitId: string;
  brandId?: string | null | undefined;
  unitPrice: number;
  returnPolicy: 'full' | 'partial' | 'none';
  createdBy: string;
}

export class UpstreamEmsClient {
  private baseUrl: string;
  private username: string;
  private password: string;
  private syncEnabled: boolean;
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;
  private upstreamUserId: string | null = null;

  constructor(config?: UpstreamEmsConfig) {
    this.baseUrl = (config?.baseUrl || process.env.EMS_API_BASE_URL || 'https://api.cirrusmarine.site/api/v1/ems').replace(/\/+$/, '');
    this.username = config?.username || process.env.EMS_API_USERNAME || 'admin';
    this.password = config?.password || process.env.EMS_API_PASSWORD || 'cirrusadmin2019';
    this.syncEnabled = config?.syncEnabled ?? (process.env.EMS_SYNC_ENABLED === 'true');
  }

  /**
   * ตรวจสอบว่าเปิดโหมด Sync ไปยังระบบจริงหรือไม่
   */
  public isSyncEnabled(): boolean {
    return this.syncEnabled;
  }

  /**
   * ยืนยันตัวตนกับระบบ EMS จริง (Remote Authentication)
   * ส่ง username และ password ไปตรวจสอบกับ Cloud พี่เลี้ยงโดยตรง
   */
  public async verifyCredentials(username: string, password: string): Promise<{ valid: boolean; user?: any }> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        return { valid: false };
      }

      const data = await response.json() as { accessToken: string; user?: any };
      return { valid: true, user: data.user };
    } catch (err) {
      console.warn('Upstream EMS verifyCredentials error:', err instanceof Error ? err.message : err);
      return { valid: false };
    }
  }

  /**
   * ดึง Access Token ผ่านการล็อกอินอัตโนมัติ
   */
  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.accessToken && this.tokenExpiresAt > now + 60_000) {
      return this.accessToken;
    }

    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: this.username,
        password: this.password,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Upstream EMS Login Failed [${response.status}]: ${errText}`);
    }

    const data = await response.json() as { accessToken: string };
    this.accessToken = data.accessToken;
    // Set expiry to 23 hours from now (JWT typically valid for 24h)
    this.tokenExpiresAt = now + 23 * 60 * 60 * 1000;

    try {
      const parts = data.accessToken.split('.');
      if (parts[1]) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8')) as { sub?: string };
        if (payload.sub) {
          this.upstreamUserId = payload.sub;
        }
      }
    } catch {
      // Ignore JWT decode failure
    }

    return this.accessToken;
  }

  /**
   * ส่งคำขอสร้างสินค้าไปยัง EMS จริง (จะทำงานเฉพาะเมื่อเปิด EMS_SYNC_ENABLED=true)
   */
  public async syncCreateItem(item: UpstreamCreateItemInput): Promise<{ id?: string | undefined; synced: boolean }> {
    if (!this.syncEnabled) {
      // Safe Mode: ไม่ส่งไปฐานข้อมูลจริง
      return { synced: false };
    }

    try {
      const token = await this.getAccessToken();

      // Ensure partCode has no spaces or dashes as required by upstream regex
      const cleanPartCode = item.partCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() || `ITEM${Date.now()}`;

      const response = await fetch(`${this.baseUrl}/inventory/items`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: item.description,
          partCode: cleanPartCode,
          companyId: item.companyId,
          categoryId: item.categoryId,
          unitId: item.unitId,
          brandId: item.brandId || item.companyId, // Upstream requires UUID
          unitPrice: item.unitPrice,
          returnPolicy: item.returnPolicy,
          createdBy: this.upstreamUserId || item.createdBy || '81c34f06-18d1-45cc-9216-2a5f94e50fab',
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.warn(`Upstream EMS Sync Warning [${response.status}]: ${errorBody}`);
        return { synced: false };
      }

      const resData = await response.json() as { id?: string };
      return { id: resData.id, synced: true };
    } catch (error) {
      console.warn('Upstream EMS Sync Error:', error instanceof Error ? error.message : error);
      return { synced: false };
    }
  }

  /**
   * ซิงค์ข้อมูลการแก้ไขสินค้าไปยัง EMS จริง (เมื่อเปิด EMS_SYNC_ENABLED=true)
   */
  public async syncUpdateProduct(
    id: string,
    partNo: string | null | undefined,
    data: {
      description?: string | undefined;
      unitPrice?: number | undefined;
      categoryId?: string | undefined;
      unitId?: string | undefined;
      brandId?: string | null | undefined;
      isActive?: boolean | undefined;
    },
  ): Promise<{ synced: boolean }> {
    if (!this.syncEnabled) {
      return { synced: false };
    }

    try {
      const token = await this.getAccessToken();
      let targetId: string | null = id;

      // หากระบุ partNo มาด้วย ให้ค้นหา ID ที่แท้จริงบนระบบ EMS ปลายทาง
      if (partNo) {
        const cleanPartCode = partNo.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
        try {
          const listRes = await fetch(`${this.baseUrl}/inventory/items`, {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (listRes.ok) {
            const items = await listRes.json() as Array<{ id: string; partCode?: string }>;
            const match = items.find((i) => (i.partCode && i.partCode.toUpperCase() === cleanPartCode) || i.id === id);
            if (match) {
              targetId = match.id;
            }
          }
        } catch {
          // ใช้ id เดิมหากค้นหารายการไม่สำเร็จ
        }
      }

      if (!targetId) {
        return { synced: false };
      }

      const patchBody: Record<string, unknown> = {
        updatedBy: this.upstreamUserId || '81c34f06-18d1-45cc-9216-2a5f94e50fab',
      };
      if (data.description !== undefined) patchBody.description = data.description;
      if (data.unitPrice !== undefined) patchBody.unitPrice = data.unitPrice;
      if (data.categoryId !== undefined) patchBody.categoryId = data.categoryId;
      if (data.unitId !== undefined) patchBody.unitId = data.unitId;
      if (data.brandId !== undefined && data.brandId !== null) patchBody.brandId = data.brandId;

      const patchResponse = await fetch(`${this.baseUrl}/inventory/items/${targetId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(patchBody),
      });

      return { synced: patchResponse.ok };
    } catch (error) {
      console.warn('Upstream EMS syncUpdateProduct Error:', error instanceof Error ? error.message : error);
      return { synced: false };
    }
  }

  /**
   * ซิงค์สถานะเปิด/ปิดการใช้งานสินค้าไปยัง EMS จริง (เมื่อเปิด EMS_SYNC_ENABLED=true)
   */
  public async syncUpdateItemStatus(
    id: string,
    isActive: boolean,
    partNo?: string | null,
    fullItemData?: Partial<UpstreamCreateItemInput>,
  ): Promise<{ synced: boolean }> {
    return this.syncUpdateProduct(id, partNo, {
      isActive,
      description: fullItemData?.description,
      unitPrice: fullItemData?.unitPrice,
      categoryId: fullItemData?.categoryId,
      unitId: fullItemData?.unitId,
      brandId: fullItemData?.brandId,
    });
  }
}
