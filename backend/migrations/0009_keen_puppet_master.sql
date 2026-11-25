CREATE TABLE "stock_app"."requisition_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"requisition_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"quantity_issued" numeric(12, 3) NOT NULL,
	"quantity_returned" numeric(12, 3) DEFAULT '0' NOT NULL,
	"unit_cost" numeric(14, 2) DEFAULT '0' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"movement_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "requisition_items_qty_issued_ck" CHECK ("stock_app"."requisition_items"."quantity_issued" > 0),
	CONSTRAINT "requisition_items_qty_returned_ck" CHECK ("stock_app"."requisition_items"."quantity_returned" >= 0 AND "stock_app"."requisition_items"."quantity_returned" <= "stock_app"."requisition_items"."quantity_issued"),
	CONSTRAINT "requisition_items_status_ck" CHECK ("stock_app"."requisition_items"."status" in ('pending', 'partially_returned', 'completed'))
);
--> statement-breakpoint
CREATE TABLE "stock_app"."requisitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"requisition_no" text NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"borrower_name" text NOT NULL,
	"department" text,
	"reason" text,
	"expected_return_date" timestamp with time zone,
	"evidence_photo_url" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"performed_by" uuid NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "requisitions_requisition_no_unique" UNIQUE("requisition_no"),
	CONSTRAINT "requisitions_status_ck" CHECK ("stock_app"."requisitions"."status" in ('pending', 'partially_returned', 'completed', 'cancelled'))
);
--> statement-breakpoint
CREATE TABLE "stock_app"."return_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"return_id" uuid NOT NULL,
	"requisition_item_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"quantity_returned" numeric(12, 3) NOT NULL,
	"condition" text DEFAULT 'good' NOT NULL,
	"movement_id" uuid,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "return_items_qty_ck" CHECK ("stock_app"."return_items"."quantity_returned" > 0),
	CONSTRAINT "return_items_condition_ck" CHECK ("stock_app"."return_items"."condition" in ('good', 'damaged', 'lost'))
);
--> statement-breakpoint
CREATE TABLE "stock_app"."returns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"return_no" text NOT NULL,
	"requisition_id" uuid NOT NULL,
	"returner_name" text NOT NULL,
	"actual_return_date" timestamp with time zone DEFAULT now() NOT NULL,
	"days_difference" integer DEFAULT 0 NOT NULL,
	"evidence_photo_url" text,
	"received_by" uuid NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "returns_return_no_unique" UNIQUE("return_no")
);
--> statement-breakpoint
CREATE TABLE "stock_app"."sale_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sale_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"quantity" numeric(12, 3) NOT NULL,
	"unit_price" numeric(14, 2) NOT NULL,
	"subtotal" numeric(14, 2) NOT NULL,
	"movement_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sale_items_qty_ck" CHECK ("stock_app"."sale_items"."quantity" > 0),
	CONSTRAINT "sale_items_unit_price_ck" CHECK ("stock_app"."sale_items"."unit_price" >= 0),
	CONSTRAINT "sale_items_subtotal_ck" CHECK ("stock_app"."sale_items"."subtotal" >= 0)
);
--> statement-breakpoint
CREATE TABLE "stock_app"."sales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sale_no" text NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text,
	"customer_tax_id" text,
	"customer_address" text,
	"total_amount" numeric(14, 2) DEFAULT '0' NOT NULL,
	"payment_method" text DEFAULT 'cash' NOT NULL,
	"sold_by" uuid NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sales_sale_no_unique" UNIQUE("sale_no"),
	CONSTRAINT "sales_total_amount_ck" CHECK ("stock_app"."sales"."total_amount" >= 0),
	CONSTRAINT "sales_payment_method_ck" CHECK ("stock_app"."sales"."payment_method" in ('cash', 'transfer', 'credit'))
);
--> statement-breakpoint
ALTER TABLE "stock_app"."requisition_items" ADD CONSTRAINT "requisition_items_requisition_id_requisitions_id_fk" FOREIGN KEY ("requisition_id") REFERENCES "stock_app"."requisitions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."requisition_items" ADD CONSTRAINT "requisition_items_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "inventory"."items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."requisitions" ADD CONSTRAINT "requisitions_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "inventory"."warehouses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."requisitions" ADD CONSTRAINT "requisitions_performed_by_users_id_fk" FOREIGN KEY ("performed_by") REFERENCES "core"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."return_items" ADD CONSTRAINT "return_items_return_id_returns_id_fk" FOREIGN KEY ("return_id") REFERENCES "stock_app"."returns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."return_items" ADD CONSTRAINT "return_items_requisition_item_id_requisition_items_id_fk" FOREIGN KEY ("requisition_item_id") REFERENCES "stock_app"."requisition_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."return_items" ADD CONSTRAINT "return_items_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "inventory"."items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."returns" ADD CONSTRAINT "returns_requisition_id_requisitions_id_fk" FOREIGN KEY ("requisition_id") REFERENCES "stock_app"."requisitions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."returns" ADD CONSTRAINT "returns_received_by_users_id_fk" FOREIGN KEY ("received_by") REFERENCES "core"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."sale_items" ADD CONSTRAINT "sale_items_sale_id_sales_id_fk" FOREIGN KEY ("sale_id") REFERENCES "stock_app"."sales"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."sale_items" ADD CONSTRAINT "sale_items_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "inventory"."items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."sales" ADD CONSTRAINT "sales_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "inventory"."warehouses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."sales" ADD CONSTRAINT "sales_sold_by_users_id_fk" FOREIGN KEY ("sold_by") REFERENCES "core"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "requisition_items_req_idx" ON "stock_app"."requisition_items" USING btree ("requisition_id");--> statement-breakpoint
CREATE INDEX "requisition_items_item_idx" ON "stock_app"."requisition_items" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "requisitions_borrower_idx" ON "stock_app"."requisitions" USING btree ("borrower_name");--> statement-breakpoint
CREATE INDEX "requisitions_status_idx" ON "stock_app"."requisitions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "return_items_return_idx" ON "stock_app"."return_items" USING btree ("return_id");--> statement-breakpoint
CREATE INDEX "return_items_req_item_idx" ON "stock_app"."return_items" USING btree ("requisition_item_id");--> statement-breakpoint
CREATE INDEX "returns_requisition_idx" ON "stock_app"."returns" USING btree ("requisition_id");--> statement-breakpoint
CREATE INDEX "returns_actual_date_idx" ON "stock_app"."returns" USING btree ("actual_return_date");--> statement-breakpoint
CREATE INDEX "sale_items_sale_idx" ON "stock_app"."sale_items" USING btree ("sale_id");--> statement-breakpoint
CREATE INDEX "sale_items_item_idx" ON "stock_app"."sale_items" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "sales_customer_idx" ON "stock_app"."sales" USING btree ("customer_name");--> statement-breakpoint
CREATE INDEX "sales_created_at_idx" ON "stock_app"."sales" USING btree ("created_at");--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "stock_app"."requisitions" TO app_rw;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "stock_app"."requisition_items" TO app_rw;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "stock_app"."returns" TO app_rw;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "stock_app"."return_items" TO app_rw;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "stock_app"."sales" TO app_rw;--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "stock_app"."sale_items" TO app_rw;--> statement-breakpoint
GRANT SELECT ON TABLE "stock_app"."requisitions" TO app_ro;--> statement-breakpoint
GRANT SELECT ON TABLE "stock_app"."requisition_items" TO app_ro;--> statement-breakpoint
GRANT SELECT ON TABLE "stock_app"."returns" TO app_ro;--> statement-breakpoint
GRANT SELECT ON TABLE "stock_app"."return_items" TO app_ro;--> statement-breakpoint
GRANT SELECT ON TABLE "stock_app"."sales" TO app_ro;--> statement-breakpoint
GRANT SELECT ON TABLE "stock_app"."sale_items" TO app_ro;
