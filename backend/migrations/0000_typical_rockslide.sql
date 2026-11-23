CREATE SCHEMA IF NOT EXISTS "stock_app";
--> statement-breakpoint
CREATE TABLE "stock_app"."alert_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"warehouse_id" uuid NOT NULL,
	"recipient_user_id" uuid NOT NULL,
	"quantity_on_hand" numeric(12, 3) NOT NULL,
	"reorder_point" numeric(12, 3) NOT NULL,
	"delivery_status" text DEFAULT 'pending' NOT NULL,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"detected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"last_error" text,
	CONSTRAINT "alert_log_delivery_status_ck" CHECK ("stock_app"."alert_log"."delivery_status" in ('pending', 'sent', 'failed')),
	CONSTRAINT "alert_log_quantity_nonnegative_ck" CHECK ("stock_app"."alert_log"."quantity_on_hand" >= 0),
	CONSTRAINT "alert_log_reorder_nonnegative_ck" CHECK ("stock_app"."alert_log"."reorder_point" >= 0),
	CONSTRAINT "alert_log_attempt_count_nonnegative_ck" CHECK ("stock_app"."alert_log"."attempt_count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "stock_app"."alert_log" ADD CONSTRAINT "alert_log_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "inventory"."items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."alert_log" ADD CONSTRAINT "alert_log_warehouse_id_warehouses_id_fk" FOREIGN KEY ("warehouse_id") REFERENCES "inventory"."warehouses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_app"."alert_log" ADD CONSTRAINT "alert_log_recipient_user_id_users_id_fk" FOREIGN KEY ("recipient_user_id") REFERENCES "core"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "alert_log_event_item_recipient_uq" ON "stock_app"."alert_log" USING btree ("event_id","item_id","recipient_user_id");--> statement-breakpoint
CREATE INDEX "alert_log_item_detected_idx" ON "stock_app"."alert_log" USING btree ("item_id","detected_at");

