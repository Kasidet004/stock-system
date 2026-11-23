CREATE TABLE "stock_app"."auth_login_attempts" (
	"email_hash" text NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "auth_login_attempts_pkey" PRIMARY KEY("email_hash"),
	CONSTRAINT "auth_login_attempts_nonnegative_ck" CHECK ("stock_app"."auth_login_attempts"."failed_attempts" >= 0)
);
