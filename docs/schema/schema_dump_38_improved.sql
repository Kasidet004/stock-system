--
-- PostgreSQL database dump
--

-- \restrict mQXOLZUtNeEYzqtmnZH4VQiD1FacaVlaz2dBhnAxq6D19MScTVf6sNSO6XOSl2Z

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: accounting; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA accounting;


ALTER SCHEMA accounting OWNER TO postgres;

--
-- Name: assets; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA assets;


ALTER SCHEMA assets OWNER TO postgres;

--
-- Name: automation; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA automation;


ALTER SCHEMA automation OWNER TO postgres;

--
-- Name: core; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA core;


ALTER SCHEMA core OWNER TO postgres;

--
-- Name: crm; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA crm;


ALTER SCHEMA crm OWNER TO postgres;

--
-- Name: documents; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA documents;


ALTER SCHEMA documents OWNER TO postgres;

--
-- Name: fleet; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA fleet;


ALTER SCHEMA fleet OWNER TO postgres;

--
-- Name: hr; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA hr;


ALTER SCHEMA hr OWNER TO postgres;

--
-- Name: inventory; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA inventory;


ALTER SCHEMA inventory OWNER TO postgres;

--
-- Name: operations; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA operations;


ALTER SCHEMA operations OWNER TO postgres;

--
-- Name: performance; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA performance;


ALTER SCHEMA performance OWNER TO postgres;

--
-- Name: portal; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA portal;


ALTER SCHEMA portal OWNER TO postgres;

--
-- Name: procurement; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA procurement;


ALTER SCHEMA procurement OWNER TO postgres;

--
-- Name: projects; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA projects;


ALTER SCHEMA projects OWNER TO postgres;

--
-- Name: sales; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA sales;


ALTER SCHEMA sales OWNER TO postgres;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: account_type; Type: TYPE; Schema: accounting; Owner: postgres
--

CREATE TYPE accounting.account_type AS ENUM (
    'asset',
    'liability',
    'equity',
    'income',
    'expense'
);


ALTER TYPE accounting.account_type OWNER TO postgres;

--
-- Name: budget_category_type; Type: TYPE; Schema: accounting; Owner: postgres
--

CREATE TYPE accounting.budget_category_type AS ENUM (
    'income',
    'expense'
);


ALTER TYPE accounting.budget_category_type OWNER TO postgres;

--
-- Name: budget_period; Type: TYPE; Schema: accounting; Owner: postgres
--

CREATE TYPE accounting.budget_period AS ENUM (
    'monthly',
    'quarterly',
    'yearly',
    'custom'
);


ALTER TYPE accounting.budget_period OWNER TO postgres;

--
-- Name: budget_status; Type: TYPE; Schema: accounting; Owner: postgres
--

CREATE TYPE accounting.budget_status AS ENUM (
    'draft',
    'active',
    'closed'
);


ALTER TYPE accounting.budget_status OWNER TO postgres;

--
-- Name: journal_entry_status; Type: TYPE; Schema: accounting; Owner: postgres
--

CREATE TYPE accounting.journal_entry_status AS ENUM (
    'draft',
    'posted',
    'voided'
);


ALTER TYPE accounting.journal_entry_status OWNER TO postgres;

--
-- Name: normal_balance; Type: TYPE; Schema: accounting; Owner: postgres
--

CREATE TYPE accounting.normal_balance AS ENUM (
    'debit',
    'credit'
);


ALTER TYPE accounting.normal_balance OWNER TO postgres;

--
-- Name: petty_cash_type; Type: TYPE; Schema: accounting; Owner: postgres
--

CREATE TYPE accounting.petty_cash_type AS ENUM (
    'expense',
    'income',
    'replenishment'
);


ALTER TYPE accounting.petty_cash_type OWNER TO postgres;

--
-- Name: asset_condition; Type: TYPE; Schema: assets; Owner: postgres
--

CREATE TYPE assets.asset_condition AS ENUM (
    'excellent',
    'good',
    'fair',
    'poor'
);


ALTER TYPE assets.asset_condition OWNER TO postgres;

--
-- Name: asset_status; Type: TYPE; Schema: assets; Owner: postgres
--

CREATE TYPE assets.asset_status AS ENUM (
    'active',
    'maintenance',
    'retired',
    'disposed'
);


ALTER TYPE assets.asset_status OWNER TO postgres;

--
-- Name: tool_checkout_status; Type: TYPE; Schema: assets; Owner: postgres
--

CREATE TYPE assets.tool_checkout_status AS ENUM (
    'active',
    'returned'
);


ALTER TYPE assets.tool_checkout_status OWNER TO postgres;

--
-- Name: tool_maintenance_status; Type: TYPE; Schema: assets; Owner: postgres
--

CREATE TYPE assets.tool_maintenance_status AS ENUM (
    'scheduled',
    'in_progress',
    'completed',
    'cancelled'
);


ALTER TYPE assets.tool_maintenance_status OWNER TO postgres;

--
-- Name: tool_maintenance_type; Type: TYPE; Schema: assets; Owner: postgres
--

CREATE TYPE assets.tool_maintenance_type AS ENUM (
    'scheduled',
    'repair',
    'inspection',
    'calibration',
    'cleaning',
    'other'
);


ALTER TYPE assets.tool_maintenance_type OWNER TO postgres;

--
-- Name: tool_status; Type: TYPE; Schema: assets; Owner: postgres
--

CREATE TYPE assets.tool_status AS ENUM (
    'available',
    'checked_out',
    'maintenance',
    'retired'
);


ALTER TYPE assets.tool_status OWNER TO postgres;

--
-- Name: workflow_action_type; Type: TYPE; Schema: automation; Owner: postgres
--

CREATE TYPE automation.workflow_action_type AS ENUM (
    'update_task_status',
    'update_workorder_status',
    'assign_workorder',
    'notify_assignee',
    'send_notification'
);


ALTER TYPE automation.workflow_action_type OWNER TO postgres;

--
-- Name: workflow_entity_type; Type: TYPE; Schema: automation; Owner: postgres
--

CREATE TYPE automation.workflow_entity_type AS ENUM (
    'project',
    'work_order',
    'task',
    'any'
);


ALTER TYPE automation.workflow_entity_type OWNER TO postgres;

--
-- Name: workflow_trigger_event; Type: TYPE; Schema: automation; Owner: postgres
--

CREATE TYPE automation.workflow_trigger_event AS ENUM (
    'comment_created',
    'mention_created'
);


ALTER TYPE automation.workflow_trigger_event OWNER TO postgres;

--
-- Name: audit_severity; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.audit_severity AS ENUM (
    'info',
    'warning',
    'critical'
);


ALTER TYPE core.audit_severity OWNER TO postgres;

--
-- Name: employment_status; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.employment_status AS ENUM (
    'active',
    'on_leave',
    'resigned',
    'terminated'
);


ALTER TYPE core.employment_status OWNER TO postgres;

--
-- Name: employment_type; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.employment_type AS ENUM (
    'full_time',
    'part_time',
    'contractor',
    'intern'
);


ALTER TYPE core.employment_type OWNER TO postgres;

--
-- Name: invite_status; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.invite_status AS ENUM (
    'pending',
    'accepted',
    'revoked',
    'expired'
);


ALTER TYPE core.invite_status OWNER TO postgres;

--
-- Name: notification_channel; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.notification_channel AS ENUM (
    'in_app',
    'email',
    'push'
);


ALTER TYPE core.notification_channel OWNER TO postgres;

--
-- Name: notification_type; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.notification_type AS ENUM (
    'info',
    'success',
    'warning',
    'error',
    'reminder',
    'update'
);


ALTER TYPE core.notification_type OWNER TO postgres;

--
-- Name: permission_action; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.permission_action AS ENUM (
    'create',
    'read',
    'update',
    'delete',
    'approve',
    'export',
    'revise'
);


ALTER TYPE core.permission_action OWNER TO postgres;

--
-- Name: permission_domain; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.permission_domain AS ENUM (
    'field',
    'office',
    'shared'
);


ALTER TYPE core.permission_domain OWNER TO postgres;

--
-- Name: reminder_priority; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.reminder_priority AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);


ALTER TYPE core.reminder_priority OWNER TO postgres;

--
-- Name: reminder_recurrence; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.reminder_recurrence AS ENUM (
    'none',
    'daily',
    'weekly',
    'monthly',
    'yearly'
);


ALTER TYPE core.reminder_recurrence OWNER TO postgres;

--
-- Name: reminder_status; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.reminder_status AS ENUM (
    'pending',
    'snoozed',
    'done',
    'dismissed'
);


ALTER TYPE core.reminder_status OWNER TO postgres;

--
-- Name: user_access_scope; Type: TYPE; Schema: core; Owner: postgres
--

CREATE TYPE core.user_access_scope AS ENUM (
    'field_only',
    'office_only',
    'hybrid'
);


ALTER TYPE core.user_access_scope OWNER TO postgres;

--
-- Name: client_status; Type: TYPE; Schema: crm; Owner: postgres
--

CREATE TYPE crm.client_status AS ENUM (
    'lead',
    'prospect',
    'active',
    'inactive',
    'churned'
);


ALTER TYPE crm.client_status OWNER TO postgres;

--
-- Name: interaction_type; Type: TYPE; Schema: crm; Owner: postgres
--

CREATE TYPE crm.interaction_type AS ENUM (
    'call',
    'email',
    'meeting',
    'note',
    'follow_up',
    'demo',
    'other'
);


ALTER TYPE crm.interaction_type OWNER TO postgres;

--
-- Name: pipeline_stage; Type: TYPE; Schema: crm; Owner: postgres
--

CREATE TYPE crm.pipeline_stage AS ENUM (
    'new',
    'contacted',
    'qualified',
    'proposal',
    'negotiation',
    'won',
    'lost'
);


ALTER TYPE crm.pipeline_stage OWNER TO postgres;

--
-- Name: shared_document_entity_type; Type: TYPE; Schema: documents; Owner: postgres
--

CREATE TYPE documents.shared_document_entity_type AS ENUM (
    'project',
    'work_order',
    'general'
);


ALTER TYPE documents.shared_document_entity_type OWNER TO postgres;

--
-- Name: fuel_type; Type: TYPE; Schema: fleet; Owner: postgres
--

CREATE TYPE fleet.fuel_type AS ENUM (
    'petrol',
    'diesel',
    'electric',
    'hybrid',
    'lpg',
    'other'
);


ALTER TYPE fleet.fuel_type OWNER TO postgres;

--
-- Name: vehicle_log_type; Type: TYPE; Schema: fleet; Owner: postgres
--

CREATE TYPE fleet.vehicle_log_type AS ENUM (
    'fuel',
    'service',
    'repair',
    'trip',
    'inspection',
    'other'
);


ALTER TYPE fleet.vehicle_log_type OWNER TO postgres;

--
-- Name: vehicle_status; Type: TYPE; Schema: fleet; Owner: postgres
--

CREATE TYPE fleet.vehicle_status AS ENUM (
    'active',
    'maintenance',
    'out_of_service',
    'sold'
);


ALTER TYPE fleet.vehicle_status OWNER TO postgres;

--
-- Name: attendance_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.attendance_status AS ENUM (
    'present',
    'absent',
    'late',
    'half_day',
    'on_leave',
    'holiday'
);


ALTER TYPE hr.attendance_status OWNER TO postgres;

--
-- Name: certification_category; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.certification_category AS ENUM (
    'safety',
    'technical',
    'compliance',
    'professional',
    'other'
);


ALTER TYPE hr.certification_category OWNER TO postgres;

--
-- Name: certification_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.certification_status AS ENUM (
    'active',
    'expired',
    'revoked'
);


ALTER TYPE hr.certification_status OWNER TO postgres;

--
-- Name: checkout_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.checkout_type AS ENUM (
    'manual',
    'auto_adjusted'
);


ALTER TYPE hr.checkout_type OWNER TO postgres;

--
-- Name: clock_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.clock_type AS ENUM (
    'clock_in',
    'clock_out'
);


ALTER TYPE hr.clock_type OWNER TO postgres;

--
-- Name: compensation_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.compensation_type AS ENUM (
    'salary',
    'hourly',
    'contractor',
    'commission'
);


ALTER TYPE hr.compensation_type OWNER TO postgres;

--
-- Name: expense_claim_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.expense_claim_status AS ENUM (
    'draft',
    'submitted',
    'approved',
    'rejected',
    'paid'
);


ALTER TYPE hr.expense_claim_status OWNER TO postgres;

--
-- Name: holiday_ot_rule; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.holiday_ot_rule AS ENUM (
    'hourly',
    'none'
);


ALTER TYPE hr.holiday_ot_rule OWNER TO postgres;

--
-- Name: holiday_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.holiday_type AS ENUM (
    'public',
    'company',
    'special'
);


ALTER TYPE hr.holiday_type OWNER TO postgres;

--
-- Name: leave_balance_category; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.leave_balance_category AS ENUM (
    'annual',
    'sick',
    'other'
);


ALTER TYPE hr.leave_balance_category OWNER TO postgres;

--
-- Name: leave_payroll_treatment; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.leave_payroll_treatment AS ENUM (
    'paid',
    'unpaid'
);


ALTER TYPE hr.leave_payroll_treatment OWNER TO postgres;

--
-- Name: leave_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.leave_status AS ENUM (
    'pending',
    'approved',
    'rejected',
    'cancelled'
);


ALTER TYPE hr.leave_status OWNER TO postgres;

--
-- Name: leave_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.leave_type AS ENUM (
    'annual',
    'sick',
    'unpaid',
    'maternity',
    'paternity',
    'emergency',
    'other'
);


ALTER TYPE hr.leave_type OWNER TO postgres;

--
-- Name: pay_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.pay_type AS ENUM (
    'salary',
    'hourly',
    'contractor',
    'bonus',
    'commission'
);


ALTER TYPE hr.pay_type OWNER TO postgres;

--
-- Name: payment_frequency; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.payment_frequency AS ENUM (
    'monthly',
    'biweekly',
    'weekly',
    'hourly'
);


ALTER TYPE hr.payment_frequency OWNER TO postgres;

--
-- Name: payroll_component_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.payroll_component_type AS ENUM (
    'earning',
    'deduction'
);


ALTER TYPE hr.payroll_component_type OWNER TO postgres;

--
-- Name: payroll_period_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.payroll_period_status AS ENUM (
    'draft',
    'calculating',
    'calculated',
    'reviewed',
    'approved',
    'paid'
);


ALTER TYPE hr.payroll_period_status OWNER TO postgres;

--
-- Name: payroll_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.payroll_status AS ENUM (
    'draft',
    'calculated',
    'reviewed',
    'approved',
    'paid'
);


ALTER TYPE hr.payroll_status OWNER TO postgres;

--
-- Name: training_category; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.training_category AS ENUM (
    'safety',
    'technical',
    'compliance',
    'soft_skills',
    'leadership',
    'other'
);


ALTER TYPE hr.training_category OWNER TO postgres;

--
-- Name: training_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.training_status AS ENUM (
    'scheduled',
    'in_progress',
    'completed',
    'cancelled'
);


ALTER TYPE hr.training_status OWNER TO postgres;

--
-- Name: training_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.training_type AS ENUM (
    'internal',
    'external',
    'online'
);


ALTER TYPE hr.training_type OWNER TO postgres;

--
-- Name: work_session_status; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.work_session_status AS ENUM (
    'active',
    'completed',
    'cancelled'
);


ALTER TYPE hr.work_session_status OWNER TO postgres;

--
-- Name: borrow_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.borrow_status AS ENUM (
    'borrowed',
    'partially_returned',
    'returned',
    'overdue'
);


ALTER TYPE inventory.borrow_status OWNER TO postgres;

--
-- Name: item_tracking_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.item_tracking_type AS ENUM (
    'none',
    'by_lot',
    'by_serial'
);


ALTER TYPE inventory.item_tracking_type OWNER TO postgres;

--
-- Name: item_unit_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.item_unit_status AS ENUM (
    'in_stock',
    'borrowed',
    'issued',
    'sold',
    'maintenance',
    'retired'
);


ALTER TYPE inventory.item_unit_status OWNER TO postgres;

--
-- Name: movement_reference_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.movement_reference_type AS ENUM (
    'job_part',
    'manual',
    'purchase_order_line',
    'sales_line',
    'requisition',
    'borrow_record',
    'purchase_receipt',
    'stock_transfer',
    'stock_adjustment',
    'supplier_return',
    'stock_disposal',
    'stock_count'
);


ALTER TYPE inventory.movement_reference_type OWNER TO postgres;

--
-- Name: movement_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.movement_type AS ENUM (
    'receipt',
    'issue',
    'return',
    'adjustment',
    'sale',
    'transfer_out',
    'transfer_in',
    'borrow_out',
    'borrow_return',
    'sales_return',
    'supplier_return',
    'disposal'
);


ALTER TYPE inventory.movement_type OWNER TO postgres;

--
-- Name: pending_receipt_source; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.pending_receipt_source AS ENUM (
    'quotation',
    'store_order'
);


ALTER TYPE inventory.pending_receipt_source OWNER TO postgres;

--
-- Name: pending_receipt_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.pending_receipt_status AS ENUM (
    'pending',
    'partially_received',
    'received',
    'cancelled'
);


ALTER TYPE inventory.pending_receipt_status OWNER TO postgres;

--
-- Name: purchase_receipt_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.purchase_receipt_status AS ENUM (
    'draft',
    'completed',
    'cancelled'
);


ALTER TYPE inventory.purchase_receipt_status OWNER TO postgres;

--
-- Name: requisition_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.requisition_status AS ENUM (
    'draft',
    'pending',
    'approved',
    'rejected',
    'issued'
);


ALTER TYPE inventory.requisition_status OWNER TO postgres;

--
-- Name: reservation_reference_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.reservation_reference_type AS ENUM (
    'work_order'
);


ALTER TYPE inventory.reservation_reference_type OWNER TO postgres;

--
-- Name: stock_adjustment_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.stock_adjustment_status AS ENUM (
    'draft',
    'approved',
    'cancelled'
);


ALTER TYPE inventory.stock_adjustment_status OWNER TO postgres;

--
-- Name: stock_count_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.stock_count_status AS ENUM (
    'draft',
    'counting',
    'submitted',
    'approved',
    'cancelled'
);


ALTER TYPE inventory.stock_count_status OWNER TO postgres;

--
-- Name: stock_disposal_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.stock_disposal_status AS ENUM (
    'draft',
    'approved',
    'cancelled'
);


ALTER TYPE inventory.stock_disposal_status OWNER TO postgres;

--
-- Name: stock_reservation_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.stock_reservation_status AS ENUM (
    'active',
    'released',
    'consumed'
);


ALTER TYPE inventory.stock_reservation_status OWNER TO postgres;

--
-- Name: stock_transfer_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.stock_transfer_status AS ENUM (
    'draft',
    'in_transit',
    'completed',
    'cancelled'
);


ALTER TYPE inventory.stock_transfer_status OWNER TO postgres;

--
-- Name: supplier_return_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.supplier_return_status AS ENUM (
    'draft',
    'completed',
    'cancelled'
);


ALTER TYPE inventory.supplier_return_status OWNER TO postgres;

--
-- Name: warehouse_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.warehouse_status AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE inventory.warehouse_status OWNER TO postgres;

--
-- Name: contract_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.contract_status AS ENUM (
    'draft',
    'sent',
    'active',
    'expired',
    'terminated',
    'renewed'
);


ALTER TYPE operations.contract_status OWNER TO postgres;

--
-- Name: job_part_source; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.job_part_source AS ENUM (
    'planned',
    'additional'
);


ALTER TYPE operations.job_part_source OWNER TO postgres;

--
-- Name: job_part_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.job_part_status AS ENUM (
    'planned',
    'requested',
    'issued',
    'used',
    'returned',
    'cancelled'
);


ALTER TYPE operations.job_part_status OWNER TO postgres;

--
-- Name: job_system; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.job_system AS ENUM (
    'others',
    'electrical_electronic',
    'generator_power',
    'water_maker',
    'plumbing',
    'cooling',
    'cleaning',
    'engine_room_pumps_auxiliary'
);


ALTER TYPE operations.job_system OWNER TO postgres;

--
-- Name: maintenance_frequency; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.maintenance_frequency AS ENUM (
    'one_time',
    'daily',
    'weekly',
    'monthly',
    'quarterly',
    'yearly'
);


ALTER TYPE operations.maintenance_frequency OWNER TO postgres;

--
-- Name: maintenance_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.maintenance_status AS ENUM (
    'scheduled',
    'in_progress',
    'completed',
    'cancelled'
);


ALTER TYPE operations.maintenance_status OWNER TO postgres;

--
-- Name: maintenance_type; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.maintenance_type AS ENUM (
    'preventive',
    'corrective',
    'inspection',
    'calibration',
    'cleaning',
    'other'
);


ALTER TYPE operations.maintenance_type OWNER TO postgres;

--
-- Name: priority_critical; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.priority_critical AS ENUM (
    'low',
    'medium',
    'high',
    'critical'
);


ALTER TYPE operations.priority_critical OWNER TO postgres;

--
-- Name: priority_level; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.priority_level AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);


ALTER TYPE operations.priority_level OWNER TO postgres;

--
-- Name: qc_result; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.qc_result AS ENUM (
    'pass',
    'fail',
    'na'
);


ALTER TYPE operations.qc_result OWNER TO postgres;

--
-- Name: qc_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.qc_status AS ENUM (
    'scheduled',
    'in_progress',
    'passed',
    'failed',
    'conditional',
    'cancelled'
);


ALTER TYPE operations.qc_status OWNER TO postgres;

--
-- Name: qc_type; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.qc_type AS ENUM (
    'product',
    'process',
    'incoming',
    'final',
    'audit',
    'safety'
);


ALTER TYPE operations.qc_type OWNER TO postgres;

--
-- Name: report_kind; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.report_kind AS ENUM (
    'field',
    'office'
);


ALTER TYPE operations.report_kind OWNER TO postgres;

--
-- Name: safety_incident_type; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.safety_incident_type AS ENUM (
    'injury',
    'near_miss',
    'property_damage',
    'environmental',
    'fire',
    'chemical',
    'other'
);


ALTER TYPE operations.safety_incident_type OWNER TO postgres;

--
-- Name: safety_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.safety_status AS ENUM (
    'reported',
    'under_investigation',
    'corrective_action',
    'closed'
);


ALTER TYPE operations.safety_status OWNER TO postgres;

--
-- Name: scheduled_job_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.scheduled_job_status AS ENUM (
    'scheduled',
    'in_progress',
    'completed',
    'cancelled',
    'on_hold'
);


ALTER TYPE operations.scheduled_job_status OWNER TO postgres;

--
-- Name: technician_report_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.technician_report_status AS ENUM (
    'draft',
    'submitted',
    'approved',
    'invoiced'
);


ALTER TYPE operations.technician_report_status OWNER TO postgres;

--
-- Name: work_nature; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.work_nature AS ENUM (
    'service',
    'repair',
    'new_installation',
    'rebuild',
    'additional_work'
);


ALTER TYPE operations.work_nature OWNER TO postgres;

--
-- Name: work_order_status; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.work_order_status AS ENUM (
    'open',
    'in_progress',
    'on_hold',
    'completed',
    'cancelled'
);


ALTER TYPE operations.work_order_status OWNER TO postgres;

--
-- Name: work_order_type; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.work_order_type AS ENUM (
    'maintenance',
    'repair',
    'inspection',
    'installation',
    'other',
    'service',
    'rebuild',
    'additional_work'
);


ALTER TYPE operations.work_order_type OWNER TO postgres;

--
-- Name: work_type; Type: TYPE; Schema: operations; Owner: postgres
--

CREATE TYPE operations.work_type AS ENUM (
    'repair',
    'maintenance',
    'installation',
    'inspection',
    'service',
    'other'
);


ALTER TYPE operations.work_type OWNER TO postgres;

--
-- Name: kpi_status; Type: TYPE; Schema: performance; Owner: postgres
--

CREATE TYPE performance.kpi_status AS ENUM (
    'active',
    'completed',
    'missed',
    'paused'
);


ALTER TYPE performance.kpi_status OWNER TO postgres;

--
-- Name: po_status; Type: TYPE; Schema: procurement; Owner: postgres
--

CREATE TYPE procurement.po_status AS ENUM (
    'draft',
    'sent',
    'confirmed',
    'partially_received',
    'received',
    'cancelled'
);


ALTER TYPE procurement.po_status OWNER TO postgres;

--
-- Name: rfq_status; Type: TYPE; Schema: procurement; Owner: postgres
--

CREATE TYPE procurement.rfq_status AS ENUM (
    'draft',
    'sent',
    'receiving',
    'closed',
    'awarded',
    'cancelled'
);


ALTER TYPE procurement.rfq_status OWNER TO postgres;

--
-- Name: supplier_quote_status; Type: TYPE; Schema: procurement; Owner: postgres
--

CREATE TYPE procurement.supplier_quote_status AS ENUM (
    'pending',
    'submitted',
    'reviewed',
    'awarded',
    'rejected'
);


ALTER TYPE procurement.supplier_quote_status OWNER TO postgres;

--
-- Name: supplier_status; Type: TYPE; Schema: procurement; Owner: postgres
--

CREATE TYPE procurement.supplier_status AS ENUM (
    'active',
    'inactive'
);


ALTER TYPE procurement.supplier_status OWNER TO postgres;

--
-- Name: priority_level; Type: TYPE; Schema: projects; Owner: postgres
--

CREATE TYPE projects.priority_level AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);


ALTER TYPE projects.priority_level OWNER TO postgres;

--
-- Name: project_status; Type: TYPE; Schema: projects; Owner: postgres
--

CREATE TYPE projects.project_status AS ENUM (
    'planning',
    'active',
    'on_hold',
    'completed',
    'cancelled'
);


ALTER TYPE projects.project_status OWNER TO postgres;

--
-- Name: task_status; Type: TYPE; Schema: projects; Owner: postgres
--

CREATE TYPE projects.task_status AS ENUM (
    'todo',
    'in_progress',
    'review',
    'done'
);


ALTER TYPE projects.task_status OWNER TO postgres;

--
-- Name: discount_type; Type: TYPE; Schema: sales; Owner: postgres
--

CREATE TYPE sales.discount_type AS ENUM (
    'percent',
    'fixed'
);


ALTER TYPE sales.discount_type OWNER TO postgres;

--
-- Name: external_source_type; Type: TYPE; Schema: sales; Owner: postgres
--

CREATE TYPE sales.external_source_type AS ENUM (
    'import',
    'local_supplier',
    'local_purchase'
);


ALTER TYPE sales.external_source_type OWNER TO postgres;

--
-- Name: invoice_status; Type: TYPE; Schema: sales; Owner: postgres
--

CREATE TYPE sales.invoice_status AS ENUM (
    'draft',
    'sent',
    'paid',
    'partially_paid',
    'overdue',
    'cancelled'
);


ALTER TYPE sales.invoice_status OWNER TO postgres;

--
-- Name: quotation_line_type; Type: TYPE; Schema: sales; Owner: postgres
--

CREATE TYPE sales.quotation_line_type AS ENUM (
    'stock',
    'external',
    'shipping',
    'import_tax',
    'ctl',
    'other'
);


ALTER TYPE sales.quotation_line_type OWNER TO postgres;

--
-- Name: quotation_status; Type: TYPE; Schema: sales; Owner: postgres
--

CREATE TYPE sales.quotation_status AS ENUM (
    'draft',
    'sent',
    'accepted',
    'rejected',
    'expired'
);


ALTER TYPE sales.quotation_status OWNER TO postgres;

--
-- Name: recurring_frequency; Type: TYPE; Schema: sales; Owner: postgres
--

CREATE TYPE sales.recurring_frequency AS ENUM (
    'weekly',
    'biweekly',
    'monthly',
    'quarterly',
    'yearly'
);


ALTER TYPE sales.recurring_frequency OWNER TO postgres;

--
-- Name: recurring_status; Type: TYPE; Schema: sales; Owner: postgres
--

CREATE TYPE sales.recurring_status AS ENUM (
    'active',
    'paused',
    'completed'
);


ALTER TYPE sales.recurring_status OWNER TO postgres;

--
-- Name: enforce_journal_entry_insert_draft(); Type: FUNCTION; Schema: accounting; Owner: postgres
--

CREATE FUNCTION accounting.enforce_journal_entry_insert_draft() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.status <> 'draft' THEN
    RAISE EXCEPTION 'New journal entries must be inserted with status = draft; got %. Post via UPDATE instead.', NEW.status;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION accounting.enforce_journal_entry_insert_draft() OWNER TO postgres;

--
-- Name: enforce_journal_entry_lifecycle(); Type: FUNCTION; Schema: accounting; Owner: postgres
--

CREATE FUNCTION accounting.enforce_journal_entry_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  line_debit numeric(14,2);
  line_credit numeric(14,2);
  frozen accounting.journal_entries;
BEGIN
  IF OLD.status = 'voided' THEN
    RAISE EXCEPTION 'Journal entry % is voided and cannot be modified', OLD.entry_number;
  END IF;

  IF OLD.status = 'posted' THEN
    frozen := NEW;
    frozen.status := OLD.status;
    frozen.updated_at := OLD.updated_at;
    IF frozen IS DISTINCT FROM OLD THEN
      RAISE EXCEPTION 'Posted journal entry % is immutable except for voiding', OLD.entry_number;
    END IF;

    IF NEW.status = 'posted' THEN
      RETURN NEW;
    ELSIF NEW.status = 'voided' THEN
      UPDATE accounting.accounts a
      SET balance = balance - CASE WHEN a.normal_balance = 'debit' THEN agg.net_debit ELSE -agg.net_debit END
      FROM (
        SELECT account_id, SUM(debit) - SUM(credit) AS net_debit
        FROM accounting.journal_entry_lines
        WHERE journal_entry_id = NEW.id
        GROUP BY account_id
      ) agg
      WHERE a.id = agg.account_id;
      RETURN NEW;
    ELSE
      RAISE EXCEPTION 'Posted journal entry % cannot transition to %', OLD.entry_number, NEW.status;
    END IF;
  END IF;

  IF NEW.status = 'posted' THEN
    SELECT COALESCE(SUM(debit),0), COALESCE(SUM(credit),0) INTO line_debit, line_credit
      FROM accounting.journal_entry_lines WHERE journal_entry_id = NEW.id;
    IF line_debit <> line_credit THEN
      RAISE EXCEPTION 'Journal entry % is not balanced: debit=% credit=%', NEW.entry_number, line_debit, line_credit;
    END IF;
    NEW.total_debit := line_debit;
    NEW.total_credit := line_credit;
    UPDATE accounting.accounts a
    SET balance = balance + CASE WHEN a.normal_balance = 'debit' THEN agg.net_debit ELSE -agg.net_debit END
    FROM (
      SELECT account_id, SUM(debit) - SUM(credit) AS net_debit
      FROM accounting.journal_entry_lines
      WHERE journal_entry_id = NEW.id
      GROUP BY account_id
    ) agg
    WHERE a.id = agg.account_id;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION accounting.enforce_journal_entry_lifecycle() OWNER TO postgres;

--
-- Name: protect_entry_delete(); Type: FUNCTION; Schema: accounting; Owner: postgres
--

CREATE FUNCTION accounting.protect_entry_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'Cannot delete a % journal entry; void it instead', OLD.status;
  END IF;
  RETURN OLD;
END; $$;


ALTER FUNCTION accounting.protect_entry_delete() OWNER TO postgres;

--
-- Name: protect_posted_lines(); Type: FUNCTION; Schema: accounting; Owner: postgres
--

CREATE FUNCTION accounting.protect_posted_lines() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE parent_status text;
BEGIN
  SELECT status INTO parent_status FROM accounting.journal_entries
    WHERE id = COALESCE(NEW.journal_entry_id, OLD.journal_entry_id);
  IF parent_status <> 'draft' THEN
    RAISE EXCEPTION 'Cannot modify lines of a % journal entry', parent_status;
  END IF;
  RETURN COALESCE(NEW, OLD);
END; $$;


ALTER FUNCTION accounting.protect_posted_lines() OWNER TO postgres;

--
-- Name: guard_tool_checkout(); Type: FUNCTION; Schema: assets; Owner: postgres
--

CREATE FUNCTION assets.guard_tool_checkout() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_tool_status      assets.tool_status;
  v_active_checkouts integer;
BEGIN
  SELECT status INTO v_tool_status FROM assets.tools WHERE id = NEW.tool_id;

  IF v_tool_status IN ('maintenance', 'retired') THEN
    RAISE EXCEPTION 'Cannot check out tool %; it is currently %', NEW.tool_id, v_tool_status;
  END IF;

  SELECT count(*) INTO v_active_checkouts
    FROM assets.tool_checkouts
   WHERE tool_id = NEW.tool_id AND status = 'active';

  IF v_active_checkouts > 0 THEN
    RAISE EXCEPTION 'Cannot check out tool %; it already has an active checkout', NEW.tool_id;
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION assets.guard_tool_checkout() OWNER TO postgres;

--
-- Name: sync_tool_status_on_checkout(); Type: FUNCTION; Schema: assets; Owner: postgres
--

CREATE FUNCTION assets.sync_tool_status_on_checkout() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE assets.tools SET status = 'checked_out' WHERE id = NEW.tool_id;
  RETURN NEW;
END; $$;


ALTER FUNCTION assets.sync_tool_status_on_checkout() OWNER TO postgres;

--
-- Name: sync_tool_status_on_return(); Type: FUNCTION; Schema: assets; Owner: postgres
--

CREATE FUNCTION assets.sync_tool_status_on_return() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.status = 'returned' AND OLD.status = 'active' THEN
    -- Never resurrect a retired tool just because a checkout closed;
    -- otherwise, hand it back to available.
    UPDATE assets.tools
       SET status = 'available'
     WHERE id = NEW.tool_id AND status <> 'retired';
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION assets.sync_tool_status_on_return() OWNER TO postgres;

--
-- Name: prevent_role_delete(); Type: FUNCTION; Schema: core; Owner: postgres
--

CREATE FUNCTION core.prevent_role_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- ป้องกันการลบ System Role
    IF OLD.is_system_role = TRUE THEN
        RAISE EXCEPTION
            'System Role "%" cannot be deleted',
            OLD.name;
    END IF;

    -- ป้องกันการลบ Custom Role ที่มี User ใช้งาน
    IF EXISTS (
        SELECT 1
        FROM core.user_roles
        WHERE role_id = OLD.id
    ) THEN
        RAISE EXCEPTION
            'Cannot delete Role "%": It is currently assigned to users',
            OLD.name;
    END IF;

    RETURN OLD;
END;
$$;


ALTER FUNCTION core.prevent_role_delete() OWNER TO postgres;

--
-- Name: set_updated_at(); Type: FUNCTION; Schema: core; Owner: postgres
--

CREATE FUNCTION core.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


ALTER FUNCTION core.set_updated_at() OWNER TO postgres;

--
-- Name: transfer_user_department(uuid, uuid, uuid[], uuid, text); Type: FUNCTION; Schema: core; Owner: postgres
--

CREATE FUNCTION core.transfer_user_department(p_user_id uuid, p_new_department_id uuid, p_new_role_ids uuid[] DEFAULT ARRAY[]::uuid[], p_assigned_by uuid DEFAULT NULL::uuid, p_note text DEFAULT NULL::text) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_old_department_id UUID;
    v_old_department_name TEXT;
    v_new_department_name TEXT;
    v_department_active BOOLEAN;

    v_role_count INTEGER;
    v_valid_role_count INTEGER;

    v_old_roles JSONB;
    v_new_roles JSONB;
BEGIN
    -- 1. Lock User and get current Department
    SELECT department_id
    INTO v_old_department_id
    FROM core.users
    WHERE id = p_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'User not found: %', p_user_id;
    END IF;

    IF v_old_department_id IS NULL THEN
        RAISE EXCEPTION 'User does not have a Department';
    END IF;

    IF v_old_department_id = p_new_department_id THEN
        RAISE EXCEPTION 'User is already in the selected Department';
    END IF;

    -- 2. Get old Department name
    SELECT name
    INTO v_old_department_name
    FROM core.departments
    WHERE id = v_old_department_id;

    -- 3. Validate destination Department
    SELECT name, is_active
    INTO v_new_department_name, v_department_active
    FROM core.departments
    WHERE id = p_new_department_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Destination Department not found';
    END IF;

    IF v_department_active IS NOT TRUE THEN
        RAISE EXCEPTION 'Destination Department is inactive';
    END IF;

    -- 4. Normalize Role list
    p_new_role_ids := COALESCE(
        p_new_role_ids,
        ARRAY[]::UUID[]
    );

    IF array_position(p_new_role_ids, NULL::UUID) IS NOT NULL THEN
        RAISE EXCEPTION 'Role ID list cannot contain NULL';
    END IF;

    SELECT COUNT(DISTINCT role_id)
    INTO v_role_count
    FROM unnest(p_new_role_ids) AS x(role_id);

    IF v_role_count <> cardinality(p_new_role_ids) THEN
        RAISE EXCEPTION 'Duplicate Role IDs are not allowed';
    END IF;

    -- 5. Lock selected Roles
    PERFORM 1
    FROM core.roles
    WHERE id = ANY(p_new_role_ids)
    FOR UPDATE;

    -- 6. Validate selected Custom Roles
    SELECT COUNT(*)
    INTO v_valid_role_count
    FROM core.roles
    WHERE id = ANY(p_new_role_ids)
      AND is_system_role = FALSE
      AND department_id = p_new_department_id;

    IF v_valid_role_count <> cardinality(p_new_role_ids) THEN
        RAISE EXCEPTION
            'One or more selected Roles are invalid or do not belong to the destination Department';
    END IF;

    -- 7. Capture old Custom Role snapshot
    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'id', r.id,
                'name', r.name,
                'description', r.description
            )
            ORDER BY r.name
        ),
        '[]'::JSONB
    )
    INTO v_old_roles
    FROM core.user_roles ur
    JOIN core.roles r
        ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND r.is_system_role = FALSE;

    -- 8. Remove old Custom Role assignments
    DELETE FROM core.user_roles ur
    USING core.roles r
    WHERE ur.role_id = r.id
      AND ur.user_id = p_user_id
      AND r.is_system_role = FALSE;

    -- 9. Update User Department
    UPDATE core.users
    SET department_id = p_new_department_id,
        department = v_new_department_name
    WHERE id = p_user_id;

    -- 10. Assign new Custom Roles
    INSERT INTO core.user_roles (
        user_id,
        role_id,
        assigned_by
    )
    SELECT
        p_user_id,
        role_id,
        p_assigned_by
    FROM unnest(p_new_role_ids) AS x(role_id);

    -- 11. Capture new Custom Role snapshot
    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'id', r.id,
                'name', r.name,
                'description', r.description
            )
            ORDER BY r.name
        ),
        '[]'::JSONB
    )
    INTO v_new_roles
    FROM core.user_roles ur
    JOIN core.roles r
        ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND r.is_system_role = FALSE
      AND r.department_id = p_new_department_id;

    -- 12. Record transfer history
    INSERT INTO core.user_department_transfers (
        user_id,
        from_department_id,
        to_department_id,
        from_department_name,
        to_department_name,
        old_roles,
        new_roles,
        transferred_by,
        note
    )
    VALUES (
        p_user_id,
        v_old_department_id,
        p_new_department_id,
        v_old_department_name,
        v_new_department_name,
        v_old_roles,
        v_new_roles,
        p_assigned_by,
        NULLIF(BTRIM(p_note), '')
    );

END;
$$;


ALTER FUNCTION core.transfer_user_department(p_user_id uuid, p_new_department_id uuid, p_new_role_ids uuid[], p_assigned_by uuid, p_note text) OWNER TO postgres;

--
-- Name: validate_department_role_changes(); Type: FUNCTION; Schema: core; Owner: postgres
--

CREATE FUNCTION core.validate_department_role_changes() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- กรณีเปลี่ยน Department ของ User
    IF TG_TABLE_NAME = 'users' THEN

        IF NEW.department_id IS DISTINCT FROM OLD.department_id THEN

            IF EXISTS (
                SELECT 1
                FROM core.user_roles ur
                JOIN core.roles r ON r.id = ur.role_id
                WHERE ur.user_id = NEW.id
                  AND (
                      r.is_system_role = FALSE
                      AND r.department_id IS DISTINCT FROM NEW.department_id
                  )
            ) THEN
                RAISE EXCEPTION
                    'Cannot change Department: User has Custom Roles from another Department';
            END IF;

        END IF;

    -- กรณีเปลี่ยน Department หรือประเภทของ Role
    ELSIF TG_TABLE_NAME = 'roles' THEN

        IF NEW.department_id IS DISTINCT FROM OLD.department_id
           OR NEW.is_system_role IS DISTINCT FROM OLD.is_system_role THEN

            IF NEW.is_system_role = FALSE
               AND NEW.department_id IS NULL THEN
                RAISE EXCEPTION
                    'Custom Role must belong to a Department';
            END IF;

            IF NEW.is_system_role = TRUE
               AND NEW.department_id IS NOT NULL THEN
                RAISE EXCEPTION
                    'System Role must not belong to a Department';
            END IF;

            IF EXISTS (
                SELECT 1
                FROM core.user_roles ur
                JOIN core.users u ON u.id = ur.user_id
                WHERE ur.role_id = NEW.id
                  AND NEW.is_system_role = FALSE
                  AND u.department_id IS DISTINCT FROM NEW.department_id
            ) THEN
                RAISE EXCEPTION
                    'Cannot change Role Department: Assigned Users belong to another Department';
            END IF;

        END IF;

    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION core.validate_department_role_changes() OWNER TO postgres;

--
-- Name: validate_role_department_required(); Type: FUNCTION; Schema: core; Owner: postgres
--

CREATE FUNCTION core.validate_role_department_required() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.is_system_role = TRUE
       AND NEW.department_id IS NOT NULL THEN
        RAISE EXCEPTION
            'System Role "%" must not belong to a Department',
            NEW.name;
    END IF;

    IF NEW.is_system_role = FALSE
       AND NEW.department_id IS NULL THEN
        RAISE EXCEPTION
            'Custom Role "%" must belong to a Department',
            NEW.name;
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION core.validate_role_department_required() OWNER TO postgres;

--
-- Name: validate_user_role_department(); Type: FUNCTION; Schema: core; Owner: postgres
--

CREATE FUNCTION core.validate_user_role_department() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_user_department_id UUID;
    v_role_department_id UUID;
    v_is_system_role BOOLEAN;
BEGIN
    SELECT department_id
    INTO v_user_department_id
    FROM core.users
    WHERE id = NEW.user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'User % does not exist', NEW.user_id;
    END IF;

    SELECT department_id, is_system_role
    INTO v_role_department_id, v_is_system_role
    FROM core.roles
    WHERE id = NEW.role_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Role % does not exist', NEW.role_id;
    END IF;

    IF v_is_system_role THEN
        IF v_role_department_id IS NOT NULL THEN
            RAISE EXCEPTION 'System Role must not belong to a Department';
        END IF;
    ELSE
        IF v_role_department_id IS NULL THEN
            RAISE EXCEPTION 'Custom Role must belong to a Department';
        END IF;

        IF v_user_department_id IS DISTINCT FROM v_role_department_id THEN
            RAISE EXCEPTION 'User and Custom Role must belong to the same Department';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;


ALTER FUNCTION core.validate_user_role_department() OWNER TO postgres;

--
-- Name: interactions_after_change(); Type: FUNCTION; Schema: crm; Owner: postgres
--

CREATE FUNCTION crm.interactions_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM crm.recompute_client_contact_dates(OLD.client_id);
    RETURN OLD;
  END IF;
  PERFORM crm.recompute_client_contact_dates(NEW.client_id);
  IF TG_OP = 'UPDATE' AND NEW.client_id IS DISTINCT FROM OLD.client_id THEN
    PERFORM crm.recompute_client_contact_dates(OLD.client_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION crm.interactions_after_change() OWNER TO postgres;

--
-- Name: recompute_client_contact_dates(uuid); Type: FUNCTION; Schema: crm; Owner: postgres
--

CREATE FUNCTION crm.recompute_client_contact_dates(p_client_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF p_client_id IS NULL THEN RETURN; END IF;
  UPDATE crm.clients
  SET last_contact_date = (SELECT MAX(occurred_on) FROM crm.interactions WHERE client_id = p_client_id),
      next_follow_up_date = (
        SELECT MIN(next_action_date) FROM crm.interactions
        WHERE client_id = p_client_id AND next_action_date IS NOT NULL AND next_action_date >= CURRENT_DATE
      )
  WHERE id = p_client_id;
END; $$;


ALTER FUNCTION crm.recompute_client_contact_dates(p_client_id uuid) OWNER TO postgres;

--
-- Name: apply_leave_balance_adjustment(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.apply_leave_balance_adjustment() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO hr.leave_balances (employee_id, year, annual, sick, other, created_by)
  VALUES (
    NEW.employee_id, NEW.year,
    CASE WHEN NEW.leave_type = 'annual' THEN NEW.amount ELSE 0 END,
    CASE WHEN NEW.leave_type = 'sick' THEN NEW.amount ELSE 0 END,
    CASE WHEN NEW.leave_type = 'other' THEN NEW.amount ELSE 0 END,
    NEW.created_by
  )
  ON CONFLICT (employee_id, year) DO UPDATE SET
    annual = hr.leave_balances.annual + EXCLUDED.annual,
    sick   = hr.leave_balances.sick   + EXCLUDED.sick,
    other  = hr.leave_balances.other  + EXCLUDED.other,
    updated_at = now();
  RETURN NEW;
END; $$;


ALTER FUNCTION hr.apply_leave_balance_adjustment() OWNER TO postgres;

--
-- Name: calc_leave_overtime_minutes(text, timestamp with time zone); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.calc_leave_overtime_minutes(p_window_code text, p_scanned_at timestamp with time zone) RETURNS integer
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_reference_time time;
        v_bangkok_ts timestamp;
        v_minutes_of_day integer;
        v_reference_minutes integer;
      BEGIN
        -- claude_prompt.txt §2.2 "Do not calculate overtime for other window codes."
        IF p_window_code IS DISTINCT FROM 'leave' THEN
          RETURN NULL;
        END IF;

        -- claude_prompt.txt §Phase1.5 "How reference_time is selected for
        -- the leave window": the single hr.attendance_windows row whose
        -- code = 'leave' (idx_attendance_windows_code is UNIQUE on code,
        -- so at most one row can match). Read live, every call -- never
        -- cached, never hardcoded.
        SELECT reference_time INTO v_reference_time
        FROM hr.attendance_windows
        WHERE code = 'leave';

        -- No 'leave' window configured, or it has no reference_time set:
        -- mirrors device-scan-rules.ts's own "referenceMinutes === null ->
        -- return null" defensive pattern for computeEarlyLeaveMinutes --
        -- never guess a time, never raise an error for a config gap.
        IF v_reference_time IS NULL THEN
          RETURN NULL;
        END IF;

        -- Bangkok wall-clock time-of-day, truncated to the minute --
        -- the exact arithmetic device-scan-rules.ts's bangkokMinutesOfDay()
        -- uses (fixed +7h shift off the UTC instant; see this file's own
        -- header comment for why this, not a named timezone, was chosen).
        v_bangkok_ts := (p_scanned_at AT TIME ZONE 'UTC') + interval '7 hours';
        v_minutes_of_day := EXTRACT(HOUR FROM v_bangkok_ts)::integer * 60
          + EXTRACT(MINUTE FROM v_bangkok_ts)::integer;
        v_reference_minutes := EXTRACT(HOUR FROM v_reference_time)::integer * 60
          + EXTRACT(MINUTE FROM v_reference_time)::integer;

        -- claude_prompt.txt §2.2 rules: later -> positive minutes; equal
        -- or earlier -> NULL (early departure stays early_leave_minutes'
        -- own, untouched responsibility).
        IF v_minutes_of_day > v_reference_minutes THEN
          RETURN v_minutes_of_day - v_reference_minutes;
        ELSE
          RETURN NULL;
        END IF;
      END;
      $$;


ALTER FUNCTION hr.calc_leave_overtime_minutes(p_window_code text, p_scanned_at timestamp with time zone) OWNER TO postgres;

--
-- Name: clock_attendance_sync_daily_record(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.clock_attendance_sync_daily_record() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_tz text;
        v_date date;
      BEGIN
        v_tz := current_setting('app.timezone', true);
        IF v_tz IS NULL OR v_tz = '' THEN
          SELECT COALESCE(timezone, 'Asia/Bangkok') INTO v_tz FROM core.organization LIMIT 1;
        END IF;
        v_date := (NEW."timestamp" AT TIME ZONE COALESCE(v_tz, 'Asia/Bangkok'))::date;

        INSERT INTO hr.attendance_records (
          employee_id, date, status, check_in_at, check_out_at, created_by
        ) VALUES (
          NEW.user_id, v_date,
          (CASE WHEN NEW.clock_type = 'clock_in' THEN 'present' ELSE 'absent' END)::hr.attendance_status,
          CASE WHEN NEW.clock_type = 'clock_in' THEN NEW."timestamp" ELSE NULL END,
          CASE WHEN NEW.clock_type = 'clock_out' THEN NEW."timestamp" ELSE NULL END,
          NEW.created_by
        )
        ON CONFLICT (employee_id, date) DO UPDATE SET
          status       = CASE WHEN NEW.clock_type = 'clock_in'
                               THEN 'present'::hr.attendance_status
                               ELSE hr.attendance_records.status END,
          check_in_at  = CASE WHEN NEW.clock_type = 'clock_in'
                               THEN LEAST(COALESCE(hr.attendance_records.check_in_at, NEW."timestamp"), NEW."timestamp")
                               ELSE hr.attendance_records.check_in_at END,
          check_out_at = CASE WHEN NEW.clock_type = 'clock_out'
                               THEN GREATEST(COALESCE(hr.attendance_records.check_out_at, NEW."timestamp"), NEW."timestamp")
                               ELSE hr.attendance_records.check_out_at END,
          updated_at = now();

        RETURN NEW;
      END; $$;


ALTER FUNCTION hr.clock_attendance_sync_daily_record() OWNER TO postgres;

--
-- Name: device_scans_set_leave_overtime(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.device_scans_set_leave_overtime() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        NEW.over_time := hr.calc_leave_overtime_minutes(NEW.window_code, NEW.scanned_at);
        RETURN NEW;
      END;
      $$;


ALTER FUNCTION hr.device_scans_set_leave_overtime() OWNER TO postgres;

--
-- Name: expense_claim_items_after_change(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.expense_claim_items_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM hr.recompute_expense_claim_total(OLD.expense_claim_id);
    RETURN OLD;
  END IF;
  PERFORM hr.recompute_expense_claim_total(NEW.expense_claim_id);
  IF TG_OP = 'UPDATE' AND NEW.expense_claim_id IS DISTINCT FROM OLD.expense_claim_id THEN
    PERFORM hr.recompute_expense_claim_total(OLD.expense_claim_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION hr.expense_claim_items_after_change() OWNER TO postgres;

--
-- Name: guard_payroll_finalization(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.guard_payroll_finalization() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF OLD.status = 'paid' THEN
    RAISE EXCEPTION 'payroll_records % is paid and fully frozen; insert a new record referencing it via adjusts_record_id instead of editing it', OLD.id;
  END IF;

  IF OLD.status = 'approved' THEN
    IF NEW.status = 'approved' THEN
      RAISE EXCEPTION 'payroll_records % is approved; only a transition to paid is allowed, not further edits', OLD.id;
    END IF;
    IF NEW.status <> 'paid' THEN
      RAISE EXCEPTION 'payroll_records % is approved; the only legal next status is paid, not %', OLD.id, NEW.status;
    END IF;
    -- gross_pay/total_deductions/net_pay are GENERATED STORED columns --
    -- inside a BEFORE trigger, NEW's generated-column values aren't
    -- computed yet (Postgres fills them in only after every BEFORE ROW
    -- trigger has run), so comparing them here would always look
    -- "different" from OLD's real stored value even when nothing
    -- meaningful changed. Excluded for that reason, not because they're
    -- allowed to differ.
    IF (to_jsonb(OLD) - 'status' - 'updated_at' - 'paid_at' - 'gross_pay' - 'total_deductions' - 'net_pay')
       IS DISTINCT FROM
       (to_jsonb(NEW) - 'status' - 'updated_at' - 'paid_at' - 'gross_pay' - 'total_deductions' - 'net_pay') THEN
      RAISE EXCEPTION 'payroll_records % is approved; only status (-> paid) and paid_at may change, no other field', OLD.id;
    END IF;
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION hr.guard_payroll_finalization() OWNER TO postgres;

--
-- Name: leave_requests_apply_balance(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.leave_requests_apply_balance() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_category hr.leave_balance_category;
  v_year     integer;
BEGIN
  -- Some leave_requests rows have no employee_id (employee_name-only,
  -- free-text entries) — nothing to adjust a balance for in that case.
  IF NEW.employee_id IS NULL THEN
    RETURN NEW;
  END IF;

  v_category := hr.leave_type_to_balance_category(NEW.type);
  IF v_category IS NULL THEN
    RETURN NEW;  -- unpaid leave: doesn't touch any balance
  END IF;

  v_year := EXTRACT(YEAR FROM NEW.start_date)::integer;

  IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
    INSERT INTO hr.leave_balance_adjustments (
      employee_id, year, leave_type, amount, reason, related_leave_request_id, created_by
    ) VALUES (
      NEW.employee_id, v_year, v_category, -NEW.days,
      'Auto-deducted: leave request ' || NEW.id || ' approved',
      NEW.id, COALESCE(NEW.reviewed_by, NEW.created_by)
    );

  ELSIF NEW.status = 'cancelled' AND OLD.status = 'approved' THEN
    INSERT INTO hr.leave_balance_adjustments (
      employee_id, year, leave_type, amount, reason, related_leave_request_id, created_by
    ) VALUES (
      NEW.employee_id, v_year, v_category, NEW.days,
      'Auto-restored: leave request ' || NEW.id || ' cancelled after approval',
      NEW.id, COALESCE(NEW.reviewed_by, NEW.created_by)
    );
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION hr.leave_requests_apply_balance() OWNER TO postgres;

--
-- Name: leave_type_to_balance_category(hr.leave_type); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.leave_type_to_balance_category(p_type hr.leave_type) RETURNS hr.leave_balance_category
    LANGUAGE sql IMMUTABLE
    AS $$
  SELECT CASE
    WHEN p_type = 'annual' THEN 'annual'::hr.leave_balance_category
    WHEN p_type = 'sick'   THEN 'sick'::hr.leave_balance_category
    WHEN p_type IN ('maternity', 'paternity', 'emergency', 'other') THEN 'other'::hr.leave_balance_category
    ELSE NULL  -- 'unpaid' (and anything else added later): no balance is tracked for it
  END;
$$;


ALTER FUNCTION hr.leave_type_to_balance_category(p_type hr.leave_type) OWNER TO postgres;

--
-- Name: protect_attendance_photo_upload_identity(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.protect_attendance_photo_upload_identity() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.content_sha256 IS DISTINCT FROM OLD.content_sha256 THEN
    RAISE EXCEPTION 'content_sha256 is immutable once set on hr.attendance_photo_uploads';
  END IF;
  IF NEW.storage_key IS DISTINCT FROM OLD.storage_key THEN
    RAISE EXCEPTION 'storage_key is immutable once set on hr.attendance_photo_uploads';
  END IF;
  IF NEW.mime_type IS DISTINCT FROM OLD.mime_type THEN
    RAISE EXCEPTION 'mime_type is immutable once set on hr.attendance_photo_uploads';
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION hr.protect_attendance_photo_upload_identity() OWNER TO postgres;

--
-- Name: recompute_device_scans_leave_overtime(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.recompute_device_scans_leave_overtime() RETURNS integer
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_count integer;
      BEGIN
        UPDATE hr.device_scans
        SET over_time = hr.calc_leave_overtime_minutes(window_code, scanned_at)
        WHERE window_code = 'leave';

        GET DIAGNOSTICS v_count = ROW_COUNT;
        RETURN v_count;
      END;
      $$;


ALTER FUNCTION hr.recompute_device_scans_leave_overtime() OWNER TO postgres;

--
-- Name: recompute_expense_claim_total(uuid); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.recompute_expense_claim_total(p_expense_claim_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE hr.expense_claims
  SET total_amount = COALESCE((SELECT SUM(amount) FROM hr.expense_claim_items WHERE expense_claim_id = p_expense_claim_id), 0)
  WHERE id = p_expense_claim_id;
END; $$;


ALTER FUNCTION hr.recompute_expense_claim_total(p_expense_claim_id uuid) OWNER TO postgres;

--
-- Name: reject_clock_attendance_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_clock_attendance_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION 'hr.clock_attendance is an immutable append-only log; individual check-in/check-out events are never edited or deleted';
      END; $$;


ALTER FUNCTION hr.reject_clock_attendance_mutation() OWNER TO postgres;

--
-- Name: reject_company_holiday_delete(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_company_holiday_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION
          'hr.company_holidays rows should not be deleted; insert a correction note or adjust ot_rule instead';
      END;
      $$;


ALTER FUNCTION hr.reject_company_holiday_delete() OWNER TO postgres;

--
-- Name: reject_company_schedule_days_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_company_schedule_days_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION
          'hr.company_working_schedule_days is append-only with its parent schedule; create a new company schedule version instead';
      END;
      $$;


ALTER FUNCTION hr.reject_company_schedule_days_mutation() OWNER TO postgres;

--
-- Name: reject_company_schedule_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_company_schedule_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION
          'hr.company_working_schedules is append-only; insert a new row with a later effective_date, never edit history';
      END;
      $$;


ALTER FUNCTION hr.reject_company_schedule_mutation() OWNER TO postgres;

--
-- Name: reject_compensation_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_compensation_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'hr.compensation is append-only; insert a new row with a later effective_date to change salary, never edit history';
END; $$;


ALTER FUNCTION hr.reject_compensation_mutation() OWNER TO postgres;

--
-- Name: reject_leave_balance_adjustment_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_leave_balance_adjustment_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'hr.leave_balance_adjustments is append-only; insert an offsetting adjustment instead of modifying history';
END; $$;


ALTER FUNCTION hr.reject_leave_balance_adjustment_mutation() OWNER TO postgres;

--
-- Name: reject_payroll_policy_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_payroll_policy_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION 'hr.payroll_policy_settings is append-only; insert a new row with a later effective_date to change policy, never edit history';
      END; $$;


ALTER FUNCTION hr.reject_payroll_policy_mutation() OWNER TO postgres;

--
-- Name: reject_work_progress_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_work_progress_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'hr.work_progress_updates is append-only; insert a new update instead of modifying history';
END; $$;


ALTER FUNCTION hr.reject_work_progress_mutation() OWNER TO postgres;

--
-- Name: reject_working_schedule_mutation(); Type: FUNCTION; Schema: hr; Owner: postgres
--

CREATE FUNCTION hr.reject_working_schedule_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION 'hr.working_schedules is append-only; insert a new row with a later effective_date to change a schedule, never edit history';
      END; $$;


ALTER FUNCTION hr.reject_working_schedule_mutation() OWNER TO postgres;

--
-- Name: allocate_fifo_lots(uuid, uuid, numeric); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.allocate_fifo_lots(p_item_id uuid, p_warehouse_id uuid, p_quantity numeric) RETURNS TABLE(lot_id uuid, quantity numeric)
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_remaining numeric := p_quantity;
  v_lot RECORD;
BEGIN
  IF p_quantity <= 0 THEN
    RAISE EXCEPTION 'Requested quantity must be positive (got %).', p_quantity USING ERRCODE = 'IV004';
  END IF;

  FOR v_lot IN
    SELECT sb.lot_id AS id, (sb.quantity_on_hand - sb.quantity_reserved) AS available
      FROM inventory.stock_balances sb
      JOIN inventory.item_lots l ON l.id = sb.lot_id
     WHERE sb.item_id = p_item_id
       AND sb.warehouse_id = p_warehouse_id
       AND sb.lot_id IS NOT NULL
       AND (sb.quantity_on_hand - sb.quantity_reserved) > 0
     ORDER BY l.received_date ASC NULLS LAST, l.created_at ASC
     FOR UPDATE OF sb
  LOOP
    EXIT WHEN v_remaining <= 0;
    lot_id := v_lot.id;
    quantity := LEAST(v_lot.available, v_remaining);
    v_remaining := v_remaining - quantity;
    RETURN NEXT;
  END LOOP;

  IF v_remaining > 0 THEN
    RAISE EXCEPTION
      'Only % of the requested % is available across all lots of item % in warehouse % combined — cannot fully allocate.',
      (p_quantity - v_remaining), p_quantity, p_item_id, p_warehouse_id USING ERRCODE = 'IV001';
  END IF;

  RETURN;
END; $$;


ALTER FUNCTION inventory.allocate_fifo_lots(p_item_id uuid, p_warehouse_id uuid, p_quantity numeric) OWNER TO postgres;

--
-- Name: borrow_lines_apply_fifo(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.borrow_lines_apply_fifo() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_tracking inventory.item_tracking_type;
BEGIN
  IF NEW.lot_id IS NULL AND NEW.item_unit_id IS NULL THEN
    SELECT tracking_type INTO v_tracking FROM inventory.items WHERE id = NEW.item_id;
    IF v_tracking = 'by_lot' THEN
      NEW.lot_id := inventory.pick_fifo_lot(NEW.item_id, NEW.warehouse_id, NEW.quantity);
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.borrow_lines_apply_fifo() OWNER TO postgres;

--
-- Name: borrow_lines_stock_out(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.borrow_lines_stock_out() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_created_by uuid;
BEGIN
  SELECT created_by INTO v_created_by FROM inventory.borrow_records WHERE id = NEW.borrow_id;

  INSERT INTO inventory.stock_ledger (
    item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
    reference_type, reference_id, lot_id, item_unit_id, performed_by
  ) VALUES (
    NEW.item_id, NEW.warehouse_id, NEW.location_id, 'borrow_out', -NEW.quantity,
    inventory.movement_unit_cost(NEW.item_id, NEW.lot_id),
    'borrow_record', NEW.id, NEW.lot_id, NEW.item_unit_id, v_created_by
  );

  IF NEW.item_unit_id IS NOT NULL THEN
    UPDATE inventory.item_units SET status = 'borrowed' WHERE id = NEW.item_unit_id;
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.borrow_lines_stock_out() OWNER TO postgres;

--
-- Name: borrow_returns_after_insert(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.borrow_returns_after_insert() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_line        inventory.borrow_lines%ROWTYPE;
  v_new_return  numeric(12,3);
BEGIN
  SELECT * INTO v_line FROM inventory.borrow_lines WHERE id = NEW.borrow_line_id FOR UPDATE;

  v_new_return := v_line.quantity_returned + NEW.quantity;

  IF v_new_return > v_line.quantity THEN
    RAISE EXCEPTION
      'Return quantity % exceeds what is still outstanding (% of % already returned)',
      NEW.quantity, v_line.quantity_returned, v_line.quantity USING ERRCODE = 'IV004';
  END IF;

  UPDATE inventory.borrow_lines
     SET quantity_returned = v_new_return
   WHERE id = NEW.borrow_line_id;

  INSERT INTO inventory.stock_ledger (
    item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
    reference_type, reference_id, lot_id, item_unit_id, performed_by
  ) VALUES (
    v_line.item_id, v_line.warehouse_id, COALESCE(NEW.location_id, v_line.location_id),
    'borrow_return', NEW.quantity,
    inventory.movement_unit_cost(v_line.item_id, v_line.lot_id),
    'borrow_record', v_line.id, v_line.lot_id, v_line.item_unit_id, NEW.received_by
  );

  IF v_line.item_unit_id IS NOT NULL AND v_new_return >= v_line.quantity THEN
    UPDATE inventory.item_units SET status = 'in_stock' WHERE id = v_line.item_unit_id;
  END IF;

  PERFORM inventory.recompute_borrow_record_status(v_line.borrow_id);

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.borrow_returns_after_insert() OWNER TO postgres;

--
-- Name: brands_touch_dependent_items(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.brands_touch_dependent_items() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.abbreviation IS DISTINCT FROM OLD.abbreviation THEN
    UPDATE inventory.items SET updated_at = now() WHERE brand_id = NEW.id;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.brands_touch_dependent_items() OWNER TO postgres;

--
-- Name: companies_touch_dependent_items(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.companies_touch_dependent_items() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.barcode_letter IS DISTINCT FROM OLD.barcode_letter THEN
    UPDATE inventory.items SET updated_at = now() WHERE company_id = NEW.id;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.companies_touch_dependent_items() OWNER TO postgres;

--
-- Name: guard_purchase_receipt_lifecycle(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_purchase_receipt_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'purchase_receipt % is % and can no longer be changed', OLD.id, OLD.status USING ERRCODE = 'IV003';
  END IF;

  IF NEW.status NOT IN ('draft', 'completed', 'cancelled') THEN
    RAISE EXCEPTION 'invalid status %', NEW.status USING ERRCODE = 'IV004';
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_purchase_receipt_lifecycle() OWNER TO postgres;

--
-- Name: guard_purchase_receipt_line_mutation(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_purchase_receipt_line_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_status inventory.purchase_receipt_status;
BEGIN
  SELECT status INTO v_status FROM inventory.purchase_receipts WHERE id = COALESCE(NEW.receipt_id, OLD.receipt_id);
  IF v_status <> 'draft' THEN
    RAISE EXCEPTION 'Cannot modify lines of purchase_receipt %; it is already %', COALESCE(NEW.receipt_id, OLD.receipt_id), v_status USING ERRCODE = 'IV003';
  END IF;
  RETURN COALESCE(NEW, OLD);
END; $$;


ALTER FUNCTION inventory.guard_purchase_receipt_line_mutation() OWNER TO postgres;

--
-- Name: guard_requisition_line_issuance(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_requisition_line_issuance() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_requisition_status inventory.requisition_status;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.quantity_issued > 0 THEN
      RAISE EXCEPTION 'Cannot delete requisition_line %; it has already had stock issued against it (quantity_issued=%)', OLD.id, OLD.quantity_issued USING ERRCODE = 'IV003';
    END IF;
    RETURN OLD;
  END IF;

  -- UPDATE
  IF NEW.quantity_issued < OLD.quantity_issued THEN
    RAISE EXCEPTION 'quantity_issued cannot decrease (% -> %) on requisition_line %; stock movements already posted are irreversible', OLD.quantity_issued, NEW.quantity_issued, OLD.id USING ERRCODE = 'IV003';
  END IF;

  IF NEW.quantity_issued > OLD.quantity_issued THEN
    SELECT status INTO v_requisition_status FROM inventory.requisitions WHERE id = NEW.requisition_id;
    IF v_requisition_status NOT IN ('approved', 'issued') THEN
      RAISE EXCEPTION 'Cannot issue against requisition_line %; parent requisition status is %, must be approved first', NEW.id, v_requisition_status USING ERRCODE = 'IV003';
    END IF;
  END IF;

  IF NEW.quantity_returned < OLD.quantity_returned THEN
    RAISE EXCEPTION 'quantity_returned cannot decrease (% -> %) on requisition_line %; stock movements already posted are irreversible', OLD.quantity_returned, NEW.quantity_returned, OLD.id USING ERRCODE = 'IV003';
  END IF;

  IF NEW.quantity_returned > OLD.quantity_returned AND OLD.quantity_returned > 0 THEN
    RAISE EXCEPTION 'requisition_line % has already been returned once (quantity_returned=%); returns for a requisition line are a single event', OLD.id, OLD.quantity_returned USING ERRCODE = 'IV003';
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_requisition_line_issuance() OWNER TO postgres;

--
-- Name: guard_stock_adjustment_lifecycle(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_adjustment_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'draft' THEN
      RAISE EXCEPTION 'stock_adjustment % is % and cannot be deleted', OLD.id, OLD.status USING ERRCODE = 'IV003';
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'stock_adjustment % is % and can no longer be changed', OLD.id, OLD.status USING ERRCODE = 'IV003';
  END IF;

  IF NEW.status = 'approved' THEN
    IF NEW.approved_by IS NULL THEN
      RAISE EXCEPTION 'stock_adjustment % needs approved_by to be approved', OLD.id USING ERRCODE = 'IV004';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM inventory.stock_adjustment_lines WHERE adjustment_id = OLD.id) THEN
      RAISE EXCEPTION 'stock_adjustment % has no lines', OLD.id USING ERRCODE = 'IV004';
    END IF;

    UPDATE inventory.stock_adjustment_lines l
       SET quantity_before = COALESCE(
             CASE WHEN l.location_id IS NOT NULL THEN
               (SELECT b.quantity_on_hand FROM inventory.stock_location_balances b
                 WHERE b.item_id = l.item_id AND b.warehouse_id = l.warehouse_id
                   AND b.location_id = l.location_id AND b.lot_id IS NOT DISTINCT FROM l.lot_id)
             ELSE
               (SELECT b.quantity_on_hand FROM inventory.stock_balances b
                 WHERE b.item_id = l.item_id AND b.warehouse_id = l.warehouse_id
                   AND b.lot_id IS NOT DISTINCT FROM l.lot_id)
             END, 0)
     WHERE l.adjustment_id = OLD.id;

    NEW.approved_at := now();
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_stock_adjustment_lifecycle() OWNER TO postgres;

--
-- Name: guard_stock_adjustment_line_mutation(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_adjustment_line_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_status inventory.stock_adjustment_status;
BEGIN
  SELECT status INTO v_status
    FROM inventory.stock_adjustments
   WHERE id = COALESCE(NEW.adjustment_id, OLD.adjustment_id);

  -- header already gone (cascade delete of a draft): nothing to protect
  IF v_status IS NOT NULL AND v_status <> 'draft' THEN
    RAISE EXCEPTION 'Cannot modify lines of stock_adjustment %; it is already %',
      COALESCE(NEW.adjustment_id, OLD.adjustment_id), v_status USING ERRCODE = 'IV003';
  END IF;
  RETURN COALESCE(NEW, OLD);
END; $$;


ALTER FUNCTION inventory.guard_stock_adjustment_line_mutation() OWNER TO postgres;

--
-- Name: guard_stock_count_lifecycle(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_count_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'draft' THEN
      RAISE EXCEPTION 'stock_count % is % and cannot be deleted', OLD.id, OLD.status USING ERRCODE = 'IV003';
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.status IN ('approved', 'cancelled') THEN
    RAISE EXCEPTION 'stock_count % is % and can no longer be changed', OLD.id, OLD.status USING ERRCODE = 'IV003';
  END IF;

  IF NEW.status <> OLD.status AND NOT (
       (OLD.status = 'draft'     AND NEW.status IN ('counting', 'cancelled'))
    OR (OLD.status = 'counting'  AND NEW.status IN ('submitted', 'cancelled'))
    OR (OLD.status = 'submitted' AND NEW.status IN ('approved', 'cancelled'))
  ) THEN
    RAISE EXCEPTION 'invalid stock_count status transition % -> %', OLD.status, NEW.status USING ERRCODE = 'IV003';
  END IF;

  -- scope is fixed once counting has started
  IF OLD.status <> 'draft' AND (
       NEW.warehouse_id IS DISTINCT FROM OLD.warehouse_id
    OR NEW.location_id  IS DISTINCT FROM OLD.location_id) THEN
    RAISE EXCEPTION 'stock_count % scope cannot change after counting has started', OLD.id USING ERRCODE = 'IV003';
  END IF;

  IF NEW.status = 'counting' AND OLD.status = 'draft' THEN
    NEW.started_at := now();
  ELSIF NEW.status = 'submitted' AND OLD.status = 'counting' THEN
    IF EXISTS (SELECT 1 FROM inventory.stock_count_lines
                WHERE count_id = OLD.id AND quantity_counted IS NULL) THEN
      RAISE EXCEPTION 'stock_count % still has lines without quantity_counted', OLD.id USING ERRCODE = 'IV004';
    END IF;
    NEW.submitted_at := now();
  ELSIF NEW.status = 'approved' AND OLD.status = 'submitted' THEN
    IF NEW.approved_by IS NULL THEN
      RAISE EXCEPTION 'stock_count % needs approved_by to be approved', OLD.id USING ERRCODE = 'IV004';
    END IF;
    NEW.approved_at := now();
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_stock_count_lifecycle() OWNER TO postgres;

--
-- Name: guard_stock_count_line(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_count_line() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_count inventory.stock_counts%ROWTYPE;
  v_loc_warehouse uuid;
BEGIN
  SELECT * INTO v_count FROM inventory.stock_counts
   WHERE id = COALESCE(NEW.count_id, OLD.count_id);

  -- header already gone (cascade delete of a draft count)
  IF NOT FOUND THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF v_count.status <> 'counting' THEN
    RAISE EXCEPTION 'Cannot change lines of stock_count %; it is %, lines exist only while counting', v_count.id, v_count.status USING ERRCODE = 'IV003';
  END IF;

  IF TG_OP = 'DELETE' THEN
    IF OLD.quantity_counted IS NOT NULL THEN
      RAISE EXCEPTION 'stock_count_line % already has a counted quantity and cannot be deleted', OLD.id USING ERRCODE = 'IV003';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'INSERT' THEN
    SELECT warehouse_id INTO v_loc_warehouse
      FROM inventory.warehouse_locations WHERE id = NEW.location_id;
    IF v_loc_warehouse IS DISTINCT FROM v_count.warehouse_id THEN
      RAISE EXCEPTION 'location % is not in warehouse % of stock_count %', NEW.location_id, v_count.warehouse_id, v_count.id USING ERRCODE = 'IV004';
    END IF;
    IF v_count.location_id IS NOT NULL AND NEW.location_id <> v_count.location_id THEN
      RAISE EXCEPTION 'location % is outside the scope of stock_count % (location %)', NEW.location_id, v_count.id, v_count.location_id USING ERRCODE = 'IV004';
    END IF;

    NEW.quantity_system := COALESCE((
      SELECT slb.quantity_on_hand
        FROM inventory.stock_location_balances slb
       WHERE slb.item_id      = NEW.item_id
         AND slb.warehouse_id = v_count.warehouse_id
         AND slb.location_id  = NEW.location_id
         AND slb.lot_id IS NOT DISTINCT FROM NEW.lot_id), 0);
    RETURN NEW;
  END IF;

  -- UPDATE: only the counted quantity and notes may change
  IF NEW.count_id IS DISTINCT FROM OLD.count_id
     OR NEW.item_id IS DISTINCT FROM OLD.item_id
     OR NEW.lot_id IS DISTINCT FROM OLD.lot_id
     OR NEW.location_id IS DISTINCT FROM OLD.location_id
     OR NEW.quantity_system IS DISTINCT FROM OLD.quantity_system THEN
    RAISE EXCEPTION 'only quantity_counted and notes can be changed on stock_count_line %', OLD.id USING ERRCODE = 'IV004';
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_stock_count_line() OWNER TO postgres;

--
-- Name: guard_stock_disposal_lifecycle(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_disposal_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'draft' THEN
      RAISE EXCEPTION 'stock_disposal % is % and cannot be deleted', OLD.id, OLD.status USING ERRCODE = 'IV003';
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'stock_disposal % is % and can no longer be changed', OLD.id, OLD.status USING ERRCODE = 'IV003';
  END IF;

  IF NEW.status = 'approved' THEN
    IF NEW.approved_by IS NULL THEN
      RAISE EXCEPTION 'stock_disposal % needs approved_by to be approved', OLD.id USING ERRCODE = 'IV004';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM inventory.stock_disposal_lines WHERE disposal_id = OLD.id) THEN
      RAISE EXCEPTION 'stock_disposal % has no lines', OLD.id USING ERRCODE = 'IV004';
    END IF;
    NEW.approved_at := now();
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_stock_disposal_lifecycle() OWNER TO postgres;

--
-- Name: guard_stock_disposal_line_mutation(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_disposal_line_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_status inventory.stock_disposal_status;
BEGIN
  SELECT status INTO v_status FROM inventory.stock_disposals
   WHERE id = COALESCE(NEW.disposal_id, OLD.disposal_id);

  IF v_status IS NOT NULL AND v_status <> 'draft' THEN   -- NULL = cascade delete of a draft
    RAISE EXCEPTION 'Cannot modify lines of stock_disposal %; it is already %',
      COALESCE(NEW.disposal_id, OLD.disposal_id), v_status USING ERRCODE = 'IV003';
  END IF;
  RETURN COALESCE(NEW, OLD);
END; $$;


ALTER FUNCTION inventory.guard_stock_disposal_line_mutation() OWNER TO postgres;

--
-- Name: guard_stock_reservation_lifecycle(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_reservation_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF OLD.status <> 'active' THEN
    RAISE EXCEPTION 'stock_reservation % is already % and cannot be changed', OLD.id, OLD.status USING ERRCODE = 'IV003';
  END IF;
  IF NEW.status NOT IN ('active', 'released', 'consumed') THEN
    RAISE EXCEPTION 'invalid status %', NEW.status USING ERRCODE = 'IV004';
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_stock_reservation_lifecycle() OWNER TO postgres;

--
-- Name: guard_stock_transfer_lifecycle(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_transfer_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF OLD.status IN ('completed', 'cancelled') THEN
    RAISE EXCEPTION 'stock_transfer % is % and can no longer be changed', OLD.id, OLD.status USING ERRCODE = 'IV003';
  END IF;

  IF NOT (
    (OLD.status = 'draft' AND NEW.status IN ('in_transit', 'completed', 'cancelled'))
    OR (OLD.status = 'in_transit' AND NEW.status IN ('completed', 'cancelled'))
    OR (NEW.status = OLD.status)
  ) THEN
    RAISE EXCEPTION 'invalid stock_transfer status transition % -> %', OLD.status, NEW.status USING ERRCODE = 'IV003';
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_stock_transfer_lifecycle() OWNER TO postgres;

--
-- Name: guard_stock_transfer_line_mutation(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_stock_transfer_line_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_status inventory.stock_transfer_status;
BEGIN
  SELECT status INTO v_status FROM inventory.stock_transfers WHERE id = COALESCE(NEW.transfer_id, OLD.transfer_id);
  IF v_status <> 'draft' THEN
    RAISE EXCEPTION 'Cannot modify lines of stock_transfer %; it is already %', COALESCE(NEW.transfer_id, OLD.transfer_id), v_status USING ERRCODE = 'IV003';
  END IF;
  RETURN COALESCE(NEW, OLD);
END; $$;


ALTER FUNCTION inventory.guard_stock_transfer_line_mutation() OWNER TO postgres;

--
-- Name: guard_supplier_return_lifecycle(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_supplier_return_lifecycle() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'draft' THEN
      RAISE EXCEPTION 'supplier_return % is % and cannot be deleted', OLD.id, OLD.status USING ERRCODE = 'IV003';
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.status <> 'draft' THEN
    RAISE EXCEPTION 'supplier_return % is % and can no longer be changed', OLD.id, OLD.status USING ERRCODE = 'IV003';
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_supplier_return_lifecycle() OWNER TO postgres;

--
-- Name: guard_supplier_return_line(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.guard_supplier_return_line() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_header inventory.supplier_returns%ROWTYPE;
  v_rl_receipt uuid;
  v_rl_item    uuid;
BEGIN
  SELECT * INTO v_header FROM inventory.supplier_returns
   WHERE id = COALESCE(NEW.supplier_return_id, OLD.supplier_return_id);

  IF NOT FOUND THEN                      -- cascade delete of a draft return
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF v_header.status <> 'draft' THEN
    RAISE EXCEPTION 'Cannot modify lines of supplier_return %; it is already %', v_header.id, v_header.status USING ERRCODE = 'IV003';
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;

  IF NEW.receipt_line_id IS NOT NULL THEN
    IF v_header.purchase_receipt_id IS NULL THEN
      RAISE EXCEPTION 'supplier_return % names no purchase_receipt, so a line cannot name receipt_line_id', v_header.id USING ERRCODE = 'IV004';
    END IF;
    SELECT receipt_id, item_id INTO v_rl_receipt, v_rl_item
      FROM inventory.purchase_receipt_lines WHERE id = NEW.receipt_line_id;
    IF v_rl_receipt IS DISTINCT FROM v_header.purchase_receipt_id THEN
      RAISE EXCEPTION 'receipt_line % is not on purchase_receipt % of supplier_return %', NEW.receipt_line_id, v_header.purchase_receipt_id, v_header.id USING ERRCODE = 'IV004';
    END IF;
    IF v_rl_item <> NEW.item_id THEN
      RAISE EXCEPTION 'line item % does not match item % of receipt_line %', NEW.item_id, v_rl_item, NEW.receipt_line_id USING ERRCODE = 'IV004';
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.guard_supplier_return_line() OWNER TO postgres;

--
-- Name: item_categories_touch_dependent_items(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.item_categories_touch_dependent_items() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.code IS DISTINCT FROM OLD.code THEN
    UPDATE inventory.items SET updated_at = now() WHERE category_id = NEW.id;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.item_categories_touch_dependent_items() OWNER TO postgres;

--
-- Name: items_set_barcode(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.items_set_barcode() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_brand_abbr      text;
  v_category_code   text;
  v_company_letter  text;
BEGIN
  SELECT abbreviation INTO v_brand_abbr FROM inventory.brands WHERE id = NEW.brand_id;
  SELECT code INTO v_category_code FROM inventory.item_categories WHERE id = NEW.category_id;
  SELECT barcode_letter INTO v_company_letter FROM inventory.companies WHERE id = NEW.company_id;

  IF v_brand_abbr IS NOT NULL AND v_category_code IS NOT NULL
     AND v_company_letter IS NOT NULL AND NEW.part_no IS NOT NULL THEN
    NEW.barcode := UPPER(v_brand_abbr) || v_category_code || UPPER(v_company_letter) || RIGHT(NEW.part_no, 5);
  ELSE
    NEW.barcode := NULL;
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.items_set_barcode() OWNER TO postgres;

--
-- Name: mark_overdue_borrows(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.mark_overdue_borrows() RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE inventory.borrow_records
     SET status = 'overdue'
   WHERE status = 'borrowed'
     AND due_date < CURRENT_DATE;
END; $$;


ALTER FUNCTION inventory.mark_overdue_borrows() OWNER TO postgres;

--
-- Name: movement_unit_cost(uuid, uuid); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.movement_unit_cost(p_item_id uuid, p_lot_id uuid) RETURNS numeric
    LANGUAGE sql STABLE
    AS $$
  SELECT COALESCE(
           (SELECT l.unit_cost FROM inventory.item_lots l WHERE l.id = p_lot_id),
           (SELECT i.unit_cost FROM inventory.items i WHERE i.id = p_item_id)
         )::numeric(14,2);
$$;


ALTER FUNCTION inventory.movement_unit_cost(p_item_id uuid, p_lot_id uuid) OWNER TO postgres;

--
-- Name: pick_fifo_lot(uuid, uuid, numeric); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.pick_fifo_lot(p_item_id uuid, p_warehouse_id uuid, p_quantity numeric) RETURNS uuid
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_lot_id uuid;
BEGIN
  SELECT sb.lot_id INTO v_lot_id
    FROM inventory.stock_balances sb
    JOIN inventory.item_lots l ON l.id = sb.lot_id
   WHERE sb.item_id = p_item_id
     AND sb.warehouse_id = p_warehouse_id
     AND sb.lot_id IS NOT NULL
     AND (sb.quantity_on_hand - sb.quantity_reserved) >= p_quantity
   ORDER BY l.received_date ASC NULLS LAST, l.created_at ASC
   FOR UPDATE OF sb SKIP LOCKED
   LIMIT 1;

  IF v_lot_id IS NULL THEN
    SELECT sb.lot_id INTO v_lot_id
      FROM inventory.stock_balances sb
      JOIN inventory.item_lots l ON l.id = sb.lot_id
     WHERE sb.item_id = p_item_id
       AND sb.warehouse_id = p_warehouse_id
       AND sb.lot_id IS NOT NULL
       AND (sb.quantity_on_hand - sb.quantity_reserved) >= p_quantity
     ORDER BY l.received_date ASC NULLS LAST, l.created_at ASC
     FOR UPDATE OF sb
     LIMIT 1;
  END IF;

  IF v_lot_id IS NULL THEN
    RAISE EXCEPTION
      'No single lot of item % in warehouse % currently has % available in one lot — split this request across multiple lots manually (FIFO auto-pick only fills a lot_id when one lot alone can cover the full quantity).',
      p_item_id, p_warehouse_id, p_quantity USING ERRCODE = 'IV001';
  END IF;

  RETURN v_lot_id;
END; $$;


ALTER FUNCTION inventory.pick_fifo_lot(p_item_id uuid, p_warehouse_id uuid, p_quantity numeric) OWNER TO postgres;

--
-- Name: purchase_receipt_post_stock(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.purchase_receipt_post_stock() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_line inventory.purchase_receipt_lines%ROWTYPE;
BEGIN
  IF NEW.status = 'completed' AND OLD.status = 'draft' THEN

    IF NOT EXISTS (SELECT 1 FROM inventory.purchase_receipt_lines WHERE receipt_id = NEW.id) THEN
      RAISE EXCEPTION 'purchase_receipt % has no lines', NEW.id USING ERRCODE = 'IV004';
    END IF;

    IF NEW.po_id IS NOT NULL AND EXISTS (
         SELECT 1 FROM inventory.purchase_receipt_lines
          WHERE receipt_id = NEW.id AND po_line_id IS NULL) THEN
      RAISE EXCEPTION 'purchase_receipt % is against purchase order %: every line needs po_line_id (use a receipt without po_id for goods not on a PO)', NEW.id, NEW.po_id USING ERRCODE = 'IV004';
    END IF;

    -- lets purchase_order_lines.quantity_received be raised from inside this transaction only
    PERFORM set_config('app.receipt_posting', 'on', true);

    FOR v_line IN
      SELECT * FROM inventory.purchase_receipt_lines WHERE receipt_id = NEW.id ORDER BY item_id ASC, lot_id ASC NULLS FIRST, id ASC
    LOOP
      -- a lot without a cost takes the cost it was received at
      IF v_line.lot_id IS NOT NULL THEN
        UPDATE inventory.item_lots SET unit_cost = v_line.unit_cost
         WHERE id = v_line.lot_id AND unit_cost IS NULL;
      END IF;

      INSERT INTO inventory.stock_ledger (
        item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
        reference_type, reference_id, lot_id, performed_by
      ) VALUES (
        v_line.item_id, v_line.warehouse_id, v_line.location_id, 'receipt', v_line.quantity, v_line.unit_cost,
        'purchase_receipt', v_line.id, v_line.lot_id, NEW.created_by
      );

      IF v_line.po_line_id IS NOT NULL THEN
        UPDATE procurement.purchase_order_lines
           SET quantity_received = quantity_received + v_line.quantity
         WHERE id = v_line.po_line_id;
      END IF;
    END LOOP;

    PERFORM set_config('app.receipt_posting', 'off', true);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.purchase_receipt_post_stock() OWNER TO postgres;

--
-- Name: recompute_borrow_record_status(uuid); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.recompute_borrow_record_status(p_borrow_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_total_qty      numeric(12,3);
  v_total_returned numeric(12,3);
  v_due_date       date;
BEGIN
  SELECT COALESCE(SUM(quantity), 0), COALESCE(SUM(quantity_returned), 0)
    INTO v_total_qty, v_total_returned
    FROM inventory.borrow_lines
   WHERE borrow_id = p_borrow_id;

  SELECT due_date INTO v_due_date
    FROM inventory.borrow_records
   WHERE id = p_borrow_id;

  UPDATE inventory.borrow_records
     SET status = CASE
           WHEN v_total_qty > 0 AND v_total_returned >= v_total_qty THEN 'returned'::inventory.borrow_status
           WHEN v_total_returned > 0                                THEN 'partially_returned'::inventory.borrow_status
           WHEN v_due_date < CURRENT_DATE                           THEN 'overdue'::inventory.borrow_status
           ELSE 'borrowed'::inventory.borrow_status
         END
   WHERE id = p_borrow_id;
END; $$;


ALTER FUNCTION inventory.recompute_borrow_record_status(p_borrow_id uuid) OWNER TO postgres;

--
-- Name: recompute_requisition_status(uuid); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.recompute_requisition_status(p_requisition_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_total_requested numeric(12,3);
  v_total_issued    numeric(12,3);
  v_current_status  inventory.requisition_status;
BEGIN
  SELECT status INTO v_current_status FROM inventory.requisitions WHERE id = p_requisition_id;

  -- Never auto-move a requisition out of draft/pending/rejected; only
  -- advance an already-approved requisition to 'issued'.
  IF v_current_status <> 'approved' THEN
    RETURN;
  END IF;

  SELECT COALESCE(SUM(quantity_requested), 0), COALESCE(SUM(quantity_issued), 0)
    INTO v_total_requested, v_total_issued
    FROM inventory.requisition_lines
   WHERE requisition_id = p_requisition_id;

  IF v_total_requested > 0 AND v_total_issued >= v_total_requested THEN
    UPDATE inventory.requisitions SET status = 'issued' WHERE id = p_requisition_id;
  END IF;
END; $$;


ALTER FUNCTION inventory.recompute_requisition_status(p_requisition_id uuid) OWNER TO postgres;

--
-- Name: reject_borrow_return_mutation(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.reject_borrow_return_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'inventory.borrow_returns is append-only; insert a correcting entry instead of modifying history' USING ERRCODE = 'IV003';
END; $$;


ALTER FUNCTION inventory.reject_borrow_return_mutation() OWNER TO postgres;

--
-- Name: reject_stock_movement_mutation(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.reject_stock_movement_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'inventory.stock_ledger is append-only; insert an offsetting movement instead of modifying history' USING ERRCODE = 'IV003';
END; $$;


ALTER FUNCTION inventory.reject_stock_movement_mutation() OWNER TO postgres;

--
-- Name: requisition_lines_apply_fifo(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.requisition_lines_apply_fifo() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_tracking inventory.item_tracking_type;
BEGIN
  IF NEW.lot_id IS NULL THEN
    SELECT tracking_type INTO v_tracking FROM inventory.items WHERE id = NEW.item_id;
    IF v_tracking = 'by_lot' THEN
      NEW.lot_id := inventory.pick_fifo_lot(NEW.item_id, NEW.warehouse_id, NEW.quantity_requested);
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.requisition_lines_apply_fifo() OWNER TO postgres;

--
-- Name: requisition_lines_issue_stock_movement(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.requisition_lines_issue_stock_movement() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_issued_delta numeric(12,3) := NEW.quantity_issued - OLD.quantity_issued;
BEGIN
  IF v_issued_delta <= 0 THEN
    RETURN NEW;
  END IF;

  INSERT INTO inventory.stock_ledger (
    item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
    reference_type, reference_id, lot_id, performed_by
  ) VALUES (
    NEW.item_id, NEW.warehouse_id, NEW.location_id, 'issue', -v_issued_delta,
    inventory.movement_unit_cost(NEW.item_id, NEW.lot_id),
    'requisition', NEW.id, NEW.lot_id, NEW.issued_by
  );

  PERFORM inventory.recompute_requisition_status(NEW.requisition_id);

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.requisition_lines_issue_stock_movement() OWNER TO postgres;

--
-- Name: requisition_lines_return_stock_movement(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.requisition_lines_return_stock_movement() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_returned_delta numeric(12,3) := NEW.quantity_returned - OLD.quantity_returned;
BEGIN
  IF v_returned_delta <= 0 THEN
    RETURN NEW;
  END IF;

  INSERT INTO inventory.stock_ledger (
    item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
    reference_type, reference_id, lot_id, performed_by
  ) VALUES (
    NEW.item_id, NEW.warehouse_id, NEW.location_id, 'return', v_returned_delta,
    inventory.movement_unit_cost(NEW.item_id, NEW.lot_id),
    'requisition', NEW.id, NEW.lot_id, NEW.returned_by
  );

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.requisition_lines_return_stock_movement() OWNER TO postgres;

--
-- Name: stock_adjustment_post_stock(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_adjustment_post_stock() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_line inventory.stock_adjustment_lines%ROWTYPE;
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'draft' THEN
    FOR v_line IN
      SELECT * FROM inventory.stock_adjustment_lines
       WHERE adjustment_id = NEW.id AND difference <> 0
       ORDER BY item_id ASC, lot_id ASC NULLS FIRST, id ASC
    LOOP
      INSERT INTO inventory.stock_ledger (
        item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
        reference_type, reference_id, lot_id, item_unit_id, performed_by, notes
      ) VALUES (
        v_line.item_id, v_line.warehouse_id, v_line.location_id, 'adjustment', v_line.difference,
        inventory.movement_unit_cost(v_line.item_id, v_line.lot_id),
        'stock_adjustment', v_line.id, v_line.lot_id, v_line.item_unit_id, NEW.adjusted_by, NEW.reason
      );
    END LOOP;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_adjustment_post_stock() OWNER TO postgres;

--
-- Name: stock_count_after_status_change(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_count_after_status_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.status = 'counting' AND OLD.status = 'draft' THEN
    INSERT INTO inventory.stock_count_lines (count_id, item_id, lot_id, location_id)
    SELECT NEW.id, slb.item_id, slb.lot_id, slb.location_id
      FROM inventory.stock_location_balances slb
     WHERE slb.warehouse_id = NEW.warehouse_id
       AND (NEW.location_id IS NULL OR slb.location_id = NEW.location_id)
       AND slb.quantity_on_hand > 0;

  ELSIF NEW.status = 'approved' AND OLD.status = 'submitted' THEN
    INSERT INTO inventory.stock_ledger (
      item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
      reference_type, reference_id, lot_id, performed_by, notes
    )
    SELECT l.item_id, NEW.warehouse_id, l.location_id, 'adjustment', l.variance,
           inventory.movement_unit_cost(l.item_id, l.lot_id),
           'stock_count', l.id, l.lot_id, NEW.approved_by, 'stock count ' || NEW.count_no
      FROM inventory.stock_count_lines l
     WHERE l.count_id = NEW.id AND l.variance <> 0
     ORDER BY l.created_at, l.id;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_count_after_status_change() OWNER TO postgres;

--
-- Name: stock_disposal_post_stock(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_disposal_post_stock() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_line inventory.stock_disposal_lines%ROWTYPE;
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'draft' THEN
    FOR v_line IN
      SELECT * FROM inventory.stock_disposal_lines WHERE disposal_id = NEW.id ORDER BY item_id ASC, lot_id ASC NULLS FIRST, id ASC
    LOOP
      INSERT INTO inventory.stock_ledger (
        item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
        reference_type, reference_id, lot_id, performed_by, notes
      ) VALUES (
        v_line.item_id, v_line.warehouse_id, v_line.location_id, 'disposal', -v_line.quantity,
        inventory.movement_unit_cost(v_line.item_id, v_line.lot_id),
        'stock_disposal', v_line.id, v_line.lot_id, NEW.created_by, NEW.reason
      );
    END LOOP;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_disposal_post_stock() OWNER TO postgres;

--
-- Name: stock_ledger_resolve_location(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_ledger_resolve_location() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_loc_warehouse uuid;
BEGIN
  IF NEW.warehouse_id IS NULL THEN
    RAISE EXCEPTION 'stock_ledger.warehouse_id is required (item %, movement_type %)', NEW.item_id, NEW.movement_type USING ERRCODE = 'IV004';
  END IF;

  -- explicit location: it must belong to the movement's warehouse
  IF NEW.location_id IS NOT NULL THEN
    SELECT warehouse_id INTO v_loc_warehouse
      FROM inventory.warehouse_locations WHERE id = NEW.location_id;
    IF v_loc_warehouse IS DISTINCT FROM NEW.warehouse_id THEN
      RAISE EXCEPTION 'location % does not belong to warehouse %', NEW.location_id, NEW.warehouse_id USING ERRCODE = 'IV004';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.quantity > 0 THEN
    -- stock coming in with no location: default location of the warehouse
    SELECT id INTO NEW.location_id
      FROM inventory.warehouse_locations
     WHERE warehouse_id = NEW.warehouse_id AND is_default;
  ELSE
    -- stock going out with no location: the default location if it covers the quantity,
    -- otherwise the location holding the most; it must cover the whole quantity on its own
    SELECT slb.location_id INTO NEW.location_id
      FROM inventory.stock_location_balances slb
      JOIN inventory.warehouse_locations wl ON wl.id = slb.location_id
     WHERE slb.item_id      = NEW.item_id
       AND slb.warehouse_id = NEW.warehouse_id
       AND slb.lot_id IS NOT DISTINCT FROM NEW.lot_id
       AND slb.quantity_on_hand >= -NEW.quantity
     ORDER BY wl.is_default DESC, slb.quantity_on_hand DESC
     LIMIT 1;

    IF NEW.location_id IS NULL THEN
      RAISE EXCEPTION
        'No single location of warehouse % holds % of item % (lot %); give the line a location_id or split it across locations.',
        NEW.warehouse_id, -NEW.quantity, NEW.item_id, COALESCE(NEW.lot_id::text, 'none') USING ERRCODE = 'IV002';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.location_id IS NULL THEN
    RAISE EXCEPTION 'warehouse % has no default location', NEW.warehouse_id USING ERRCODE = 'IV004';
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_ledger_resolve_location() OWNER TO postgres;

--
-- Name: stock_reservation_hold(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_reservation_hold() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO inventory.stock_balances (item_id, warehouse_id, lot_id, quantity_reserved, last_updated)
  VALUES (NEW.item_id, NEW.warehouse_id, NEW.lot_id, NEW.quantity, now())
  ON CONFLICT ON CONSTRAINT uq_stock_balances_key
  DO UPDATE SET quantity_reserved = inventory.stock_balances.quantity_reserved + NEW.quantity,
                last_updated = now();
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_reservation_hold() OWNER TO postgres;

--
-- Name: stock_reservation_release(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_reservation_release() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.status IN ('released', 'consumed') AND OLD.status = 'active' THEN
    IF NEW.lot_id IS NOT NULL THEN
      UPDATE inventory.stock_balances
         SET quantity_reserved = quantity_reserved - NEW.quantity, last_updated = now()
       WHERE item_id = NEW.item_id AND warehouse_id = NEW.warehouse_id AND lot_id = NEW.lot_id;
    ELSE
      UPDATE inventory.stock_balances
         SET quantity_reserved = quantity_reserved - NEW.quantity, last_updated = now()
       WHERE item_id = NEW.item_id AND warehouse_id = NEW.warehouse_id AND lot_id IS NULL;
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_reservation_release() OWNER TO postgres;

--
-- Name: stock_reservations_apply_fifo(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_reservations_apply_fifo() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_tracking inventory.item_tracking_type;
BEGIN
  IF NEW.lot_id IS NULL THEN
    SELECT tracking_type INTO v_tracking FROM inventory.items WHERE id = NEW.item_id;
    IF v_tracking = 'by_lot' THEN
      NEW.lot_id := inventory.pick_fifo_lot(NEW.item_id, NEW.warehouse_id, NEW.quantity);
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_reservations_apply_fifo() OWNER TO postgres;

--
-- Name: stock_transfer_lines_apply_fifo(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_transfer_lines_apply_fifo() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_tracking       inventory.item_tracking_type;
  v_from_warehouse uuid;
BEGIN
  IF NEW.lot_id IS NULL THEN
    SELECT tracking_type INTO v_tracking FROM inventory.items WHERE id = NEW.item_id;
    IF v_tracking = 'by_lot' THEN
      SELECT from_warehouse_id INTO v_from_warehouse FROM inventory.stock_transfers WHERE id = NEW.transfer_id;
      NEW.lot_id := inventory.pick_fifo_lot(NEW.item_id, v_from_warehouse, NEW.quantity);
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_transfer_lines_apply_fifo() OWNER TO postgres;

--
-- Name: stock_transfer_post_stock(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_transfer_post_stock() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_line inventory.stock_transfer_lines%ROWTYPE;
BEGIN
  -- Outbound leg: leaving the source warehouse.
  IF NEW.status IN ('in_transit', 'completed') AND OLD.status = 'draft' THEN
    FOR v_line IN SELECT * FROM inventory.stock_transfer_lines WHERE transfer_id = NEW.id ORDER BY item_id ASC, lot_id ASC NULLS FIRST, id ASC LOOP
      INSERT INTO inventory.stock_ledger (
        item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
        reference_type, reference_id, lot_id, performed_by
      ) VALUES (
        v_line.item_id, NEW.from_warehouse_id, v_line.from_location_id, 'transfer_out', -v_line.quantity,
        inventory.movement_unit_cost(v_line.item_id, v_line.lot_id),
        'stock_transfer', v_line.id, v_line.lot_id, NEW.transferred_by
      );
    END LOOP;
  END IF;

  -- Inbound leg: arriving at the destination warehouse.
  IF NEW.status = 'completed' THEN
    FOR v_line IN SELECT * FROM inventory.stock_transfer_lines WHERE transfer_id = NEW.id ORDER BY item_id ASC, lot_id ASC NULLS FIRST, id ASC LOOP
      INSERT INTO inventory.stock_ledger (
        item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
        reference_type, reference_id, lot_id, performed_by
      ) VALUES (
        v_line.item_id, NEW.to_warehouse_id, v_line.to_location_id, 'transfer_in', v_line.quantity,
        inventory.movement_unit_cost(v_line.item_id, v_line.lot_id),
        'stock_transfer', v_line.id, v_line.lot_id, NEW.transferred_by
      );
    END LOOP;
  END IF;

  -- Cancelling an in-transit transfer: the outbound leg already posted,
  -- so bring the stock back into the location it left.
  IF NEW.status = 'cancelled' AND OLD.status = 'in_transit' THEN
    FOR v_line IN SELECT * FROM inventory.stock_transfer_lines WHERE transfer_id = NEW.id ORDER BY item_id ASC, lot_id ASC NULLS FIRST, id ASC LOOP
      INSERT INTO inventory.stock_ledger (
        item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
        reference_type, reference_id, lot_id, performed_by, notes
      ) VALUES (
        v_line.item_id, NEW.from_warehouse_id, v_line.from_location_id, 'transfer_in', v_line.quantity,
        inventory.movement_unit_cost(v_line.item_id, v_line.lot_id),
        'stock_transfer', v_line.id, v_line.lot_id, NEW.transferred_by,
        'reversal: transfer cancelled while in transit'
      );
    END LOOP;
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.stock_transfer_post_stock() OWNER TO postgres;

--
-- Name: supplier_return_post_stock(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.supplier_return_post_stock() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_line inventory.supplier_return_lines%ROWTYPE;
  v_bad  record;
BEGIN
  IF NEW.status = 'completed' AND OLD.status = 'draft' THEN

    IF NOT EXISTS (SELECT 1 FROM inventory.supplier_return_lines WHERE supplier_return_id = NEW.id) THEN
      RAISE EXCEPTION 'supplier_return % has no lines', NEW.id USING ERRCODE = 'IV004';
    END IF;

    IF NEW.purchase_receipt_id IS NOT NULL AND EXISTS (
         SELECT 1 FROM inventory.supplier_return_lines
          WHERE supplier_return_id = NEW.id AND receipt_line_id IS NULL) THEN
      RAISE EXCEPTION 'supplier_return % is against purchase_receipt %: every line needs receipt_line_id', NEW.id, NEW.purchase_receipt_id USING ERRCODE = 'IV004';
    END IF;

    -- never return more than a receipt line received (earlier completed returns + this one)
    SELECT rl.id AS receipt_line_id, rl.quantity AS received,
           COALESCE(prev.qty, 0) + cur.qty AS returned
      INTO v_bad
      FROM (SELECT receipt_line_id, SUM(quantity) AS qty
              FROM inventory.supplier_return_lines
             WHERE supplier_return_id = NEW.id AND receipt_line_id IS NOT NULL
             GROUP BY receipt_line_id) cur
      JOIN inventory.purchase_receipt_lines rl ON rl.id = cur.receipt_line_id
      LEFT JOIN (SELECT l.receipt_line_id, SUM(l.quantity) AS qty
                   FROM inventory.supplier_return_lines l
                   JOIN inventory.supplier_returns r ON r.id = l.supplier_return_id
                  WHERE r.status = 'completed' AND r.id <> NEW.id AND l.receipt_line_id IS NOT NULL
                  GROUP BY l.receipt_line_id) prev ON prev.receipt_line_id = cur.receipt_line_id
     WHERE COALESCE(prev.qty, 0) + cur.qty > rl.quantity
     LIMIT 1;
    IF FOUND THEN
      RAISE EXCEPTION 'receipt_line % received % but % would be returned in total', v_bad.receipt_line_id, v_bad.received, v_bad.returned USING ERRCODE = 'IV004';
    END IF;

    FOR v_line IN
      SELECT * FROM inventory.supplier_return_lines
       WHERE supplier_return_id = NEW.id ORDER BY item_id ASC, lot_id ASC NULLS FIRST, id ASC
    LOOP
      INSERT INTO inventory.stock_ledger (
        item_id, warehouse_id, location_id, movement_type, quantity, unit_cost_at_movement,
        reference_type, reference_id, lot_id, performed_by, notes
      ) VALUES (
        v_line.item_id, v_line.warehouse_id, v_line.location_id, 'supplier_return', -v_line.quantity,
        inventory.movement_unit_cost(v_line.item_id, v_line.lot_id),
        'supplier_return', v_line.id, v_line.lot_id, NEW.created_by, NEW.reason
      );
    END LOOP;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.supplier_return_post_stock() OWNER TO postgres;

--
-- Name: sync_stock_balance(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.sync_stock_balance() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.warehouse_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- warehouse level (atomic upsert using uq_stock_balances_key)
  INSERT INTO inventory.stock_balances
         (item_id, warehouse_id, lot_id, quantity_on_hand, last_updated)
  VALUES (NEW.item_id, NEW.warehouse_id, NEW.lot_id, NEW.quantity, now())
  ON CONFLICT ON CONSTRAINT uq_stock_balances_key
  DO UPDATE SET quantity_on_hand = inventory.stock_balances.quantity_on_hand + NEW.quantity,
                last_updated = now();

  -- location level (atomic upsert using uq_stock_location_balances_key)
  INSERT INTO inventory.stock_location_balances
         (item_id, warehouse_id, location_id, lot_id, quantity_on_hand, last_updated)
  VALUES (NEW.item_id, NEW.warehouse_id, NEW.location_id, NEW.lot_id, NEW.quantity, now())
  ON CONFLICT ON CONSTRAINT uq_stock_location_balances_key
  DO UPDATE SET quantity_on_hand = inventory.stock_location_balances.quantity_on_hand + NEW.quantity,
                last_updated = now();

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.sync_stock_balance() OWNER TO postgres;

--
-- Name: validate_purchase_receipt_line(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.validate_purchase_receipt_line() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_receipt_po uuid;
  v_pol_po     uuid;
  v_pol_item   uuid;
BEGIN
  IF NEW.po_line_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT po_id INTO v_receipt_po FROM inventory.purchase_receipts WHERE id = NEW.receipt_id;
  IF v_receipt_po IS NULL THEN
    RAISE EXCEPTION 'receipt line names po_line_id % but purchase_receipt % has no po_id', NEW.po_line_id, NEW.receipt_id USING ERRCODE = 'IV004';
  END IF;

  SELECT purchase_order_id, item_id INTO v_pol_po, v_pol_item
    FROM procurement.purchase_order_lines WHERE id = NEW.po_line_id;

  IF v_pol_po IS DISTINCT FROM v_receipt_po THEN
    RAISE EXCEPTION 'po_line % belongs to purchase order %, not to the receipt''s purchase order %', NEW.po_line_id, v_pol_po, v_receipt_po USING ERRCODE = 'IV004';
  END IF;
  IF v_pol_item IS NOT NULL AND v_pol_item <> NEW.item_id THEN
    RAISE EXCEPTION 'receipt line item % does not match item % on po_line %', NEW.item_id, v_pol_item, NEW.po_line_id USING ERRCODE = 'IV004';
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.validate_purchase_receipt_line() OWNER TO postgres;

--
-- Name: warehouses_create_default_location(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.warehouses_create_default_location() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO inventory.warehouse_locations (warehouse_id, code, description, is_default)
  VALUES (NEW.id, 'DEFAULT', 'Default location', true)
  ON CONFLICT (warehouse_id, code) DO UPDATE SET is_default = true;
  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.warehouses_create_default_location() OWNER TO postgres;

--
-- Name: enforce_job_part_insert_status(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.enforce_job_part_insert_status() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.status = 'planned' AND NEW.source <> 'planned' THEN
    RAISE EXCEPTION 'Only source=planned rows may be inserted with status=planned';
  END IF;
  IF NEW.status NOT IN ('planned','requested') THEN
    RAISE EXCEPTION 'New job_parts rows must be inserted as planned or requested; got %', NEW.status;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION operations.enforce_job_part_insert_status() OWNER TO postgres;

--
-- Name: enforce_job_part_status_transition(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.enforce_job_part_status_transition() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.status = OLD.status THEN
    RETURN NEW;
  END IF;

  IF (OLD.status, NEW.status) NOT IN (
    ('planned',   'requested'),
    ('planned',   'cancelled'),
    ('requested', 'issued'),
    ('requested', 'cancelled'),
    ('issued',    'used'),
    ('issued',    'returned'),
    ('used',      'returned')
  ) THEN
    RAISE EXCEPTION 'Illegal job_parts status transition: % -> %', OLD.status, NEW.status;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION operations.enforce_job_part_status_transition() OWNER TO postgres;

--
-- Name: guard_job_part_session_report_lock(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.guard_job_part_session_report_lock() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        IF NEW.work_session_id IS NOT NULL AND EXISTS (
          SELECT 1 FROM operations.technician_reports tr
          WHERE tr.work_session_id = NEW.work_session_id AND tr.status <> 'draft'
        ) THEN
          RAISE EXCEPTION 'Job Parts for this Work Session are locked -- its Technician Report has already been submitted';
        END IF;
        RETURN NEW;
      END; $$;


ALTER FUNCTION operations.guard_job_part_session_report_lock() OWNER TO postgres;

--
-- Name: guard_work_order_schedule(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.guard_work_order_schedule() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_project_start date;
      BEGIN
        SELECT start_date INTO v_project_start FROM projects.projects WHERE id = NEW.project_id;
        IF v_project_start IS NOT NULL AND NEW.schedule_start < v_project_start THEN
          RAISE EXCEPTION 'Work Order schedule_start (%) cannot be earlier than its Project''s start_date (%)', NEW.schedule_start, v_project_start;
        END IF;
        RETURN NEW;
      END; $$;


ALTER FUNCTION operations.guard_work_order_schedule() OWNER TO postgres;

--
-- Name: job_part_usages_after_insert(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.job_part_usages_after_insert() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        UPDATE operations.job_parts
        SET quantity_used = quantity_used + NEW.quantity,
            status = 'used',
            used_at = COALESCE(used_at, NEW.occurred_at)
        WHERE id = NEW.job_part_id;
        RETURN NEW;
      END; $$;


ALTER FUNCTION operations.job_part_usages_after_insert() OWNER TO postgres;

--
-- Name: job_parts_after_change(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.job_parts_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.technician_report_id IS NOT NULL THEN
      PERFORM operations.recompute_technician_report_parts_total(OLD.technician_report_id);
    END IF;
    IF OLD.work_order_id IS NOT NULL THEN
      PERFORM operations.recompute_work_order_actual_cost(OLD.work_order_id);
    END IF;
    RETURN OLD;
  END IF;

  IF NEW.technician_report_id IS NOT NULL THEN
    PERFORM operations.recompute_technician_report_parts_total(NEW.technician_report_id);
  END IF;
  IF NEW.work_order_id IS NOT NULL THEN
    PERFORM operations.recompute_work_order_actual_cost(NEW.work_order_id);
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.technician_report_id IS DISTINCT FROM NEW.technician_report_id
     AND OLD.technician_report_id IS NOT NULL THEN
    PERFORM operations.recompute_technician_report_parts_total(OLD.technician_report_id);
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.work_order_id IS DISTINCT FROM NEW.work_order_id
     AND OLD.work_order_id IS NOT NULL THEN
    PERFORM operations.recompute_work_order_actual_cost(OLD.work_order_id);
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION operations.job_parts_after_change() OWNER TO postgres;

--
-- Name: job_parts_stock_movement(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.job_parts_apply_fifo() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_tracking inventory.item_tracking_type;
  v_issued_delta numeric(12,3) := NEW.quantity_issued - COALESCE(OLD.quantity_issued, 0);
BEGIN
  IF NEW.item_id IS NOT NULL AND NEW.warehouse_id IS NOT NULL
     AND NEW.lot_id IS NULL AND NEW.item_unit_id IS NULL
     AND v_issued_delta > 0 THEN
    SELECT tracking_type INTO v_tracking FROM inventory.items WHERE id = NEW.item_id;
    IF v_tracking = 'by_lot' THEN
      NEW.lot_id := inventory.pick_fifo_lot(NEW.item_id, NEW.warehouse_id, v_issued_delta);
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION operations.job_parts_apply_fifo() OWNER TO postgres;

--
-- Name: job_parts_stock_movement(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.job_parts_stock_movement() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        issued_delta   numeric(12,3) := NEW.quantity_issued - OLD.quantity_issued;
        returned_delta numeric(12,3) := NEW.quantity_returned - OLD.quantity_returned;
      BEGIN
        IF NEW.item_id IS NULL THEN
          RETURN NEW;
        END IF;

        IF issued_delta > 0 THEN
          INSERT INTO inventory.stock_ledger
            (
              item_id,
              warehouse_id,
              location_id,
              lot_id,
              item_unit_id,
              movement_type,
              quantity,
              unit_cost_at_movement,
              reference_type,
              reference_id,
              performed_by,
              work_order_id
            )
          VALUES
            (
              NEW.item_id,
              NEW.warehouse_id,
              NEW.location_id,
              NEW.lot_id,
              NEW.item_unit_id,
              'issue',
              -issued_delta,
              NEW.unit_cost,
              'job_part',
              NEW.id,
              NEW.issued_by,
              NEW.work_order_id
            );

          IF NEW.item_unit_id IS NOT NULL THEN
            UPDATE inventory.item_units SET status = 'issued' WHERE id = NEW.item_unit_id;
          END IF;
        END IF;

        IF returned_delta > 0 THEN
          INSERT INTO inventory.stock_ledger
            (
              item_id,
              warehouse_id,
              location_id,
              lot_id,
              item_unit_id,
              movement_type,
              quantity,
              unit_cost_at_movement,
              reference_type,
              reference_id,
              performed_by,
              work_order_id
            )
          VALUES
            (
              NEW.item_id,
              NEW.warehouse_id,
              NEW.location_id,
              NEW.lot_id,
              NEW.item_unit_id,
              'return',
              returned_delta,
              NEW.unit_cost,
              'job_part',
              NEW.id,
              NEW.issued_by,
              NEW.work_order_id
            );

          IF NEW.item_unit_id IS NOT NULL AND (NEW.quantity_used + NEW.quantity_returned) >= NEW.quantity_issued THEN
            UPDATE inventory.item_units SET status = 'in_stock' WHERE id = NEW.item_unit_id;
          END IF;
        END IF;

        RETURN NEW;
      END;
      $$;


ALTER FUNCTION operations.job_parts_stock_movement() OWNER TO postgres;

--
-- Name: protect_job_part_delete(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.protect_job_part_delete() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF OLD.status IN ('issued','used','returned') THEN
    RAISE EXCEPTION 'Cannot delete a % job_parts row; it has already moved stock. Cancel or return it instead.', OLD.status;
  END IF;
  RETURN OLD;
END; $$;


ALTER FUNCTION operations.protect_job_part_delete() OWNER TO postgres;

--
-- Name: qc_checklist_items_after_change(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.qc_checklist_items_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM operations.recompute_qc_overall_score(OLD.qc_inspection_id);
    RETURN OLD;
  END IF;
  PERFORM operations.recompute_qc_overall_score(NEW.qc_inspection_id);
  IF TG_OP = 'UPDATE' AND NEW.qc_inspection_id IS DISTINCT FROM OLD.qc_inspection_id THEN
    PERFORM operations.recompute_qc_overall_score(OLD.qc_inspection_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION operations.qc_checklist_items_after_change() OWNER TO postgres;

--
-- Name: recompute_qc_overall_score(uuid); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.recompute_qc_overall_score(p_qc_inspection_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_required_count integer;
  v_passed_count integer;
BEGIN
  SELECT COUNT(*) FILTER (WHERE required), COUNT(*) FILTER (WHERE required AND result = 'pass')
    INTO v_required_count, v_passed_count
    FROM operations.qc_checklist_items WHERE qc_inspection_id = p_qc_inspection_id;

  UPDATE operations.qc_inspections
  SET overall_score = CASE WHEN v_required_count = 0 THEN NULL
                           ELSE ROUND((v_passed_count::numeric / v_required_count) * 100, 2) END
  WHERE id = p_qc_inspection_id;
END; $$;


ALTER FUNCTION operations.recompute_qc_overall_score(p_qc_inspection_id uuid) OWNER TO postgres;

--
-- Name: recompute_technician_report_parts_total(uuid); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.recompute_technician_report_parts_total(p_report_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE operations.technician_reports
  SET total_parts_cost = COALESCE((SELECT SUM(total_cost) FROM operations.job_parts WHERE technician_report_id = p_report_id), 0),
      total_customer_parts_price = COALESCE((SELECT SUM(total_customer_price) FROM operations.job_parts WHERE technician_report_id = p_report_id), 0)
  WHERE id = p_report_id;
END; $$;


ALTER FUNCTION operations.recompute_technician_report_parts_total(p_report_id uuid) OWNER TO postgres;

--
-- Name: recompute_work_order_actual_cost(uuid); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.recompute_work_order_actual_cost(p_work_order_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE operations.work_orders
  SET actual_cost = COALESCE(
    (SELECT SUM(total_cost) FROM operations.job_parts WHERE work_order_id = p_work_order_id), 0
  )
  WHERE id = p_work_order_id;
END; $$;


ALTER FUNCTION operations.recompute_work_order_actual_cost(p_work_order_id uuid) OWNER TO postgres;

--
-- Name: recompute_work_order_status(uuid); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.recompute_work_order_status(p_work_order_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
            DECLARE
              v_incomplete_count int;
            BEGIN
              IF NOT EXISTS (SELECT 1 FROM hr.work_assignments WHERE work_order_id = p_work_order_id) THEN
                RETURN;
              END IF;

              SELECT COUNT(*) INTO v_incomplete_count
              FROM hr.work_assignments wa
              WHERE wa.work_order_id = p_work_order_id
                AND NOT EXISTS (
                  SELECT 1
                  FROM hr.work_sessions ws
                  WHERE ws.user_id = wa.user_id
                    AND ws.work_order_id = p_work_order_id
                    AND ws.check_out_at IS NOT NULL
                    AND ws.job_status_at_checkout = 'completed'
                    AND ws.check_in_at = (
                      SELECT MAX(ws2.check_in_at)
                      FROM hr.work_sessions ws2
                      WHERE ws2.user_id = wa.user_id
                        AND ws2.work_order_id = p_work_order_id
                    )
                );

              IF v_incomplete_count = 0 THEN
                UPDATE operations.work_orders
                SET status = 'completed'
                WHERE id = p_work_order_id AND status <> 'completed';
              END IF;
            END; $$;


ALTER FUNCTION operations.recompute_work_order_status(p_work_order_id uuid) OWNER TO postgres;

--
-- Name: reject_job_part_usage_mutation(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.reject_job_part_usage_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION 'operations.job_part_usages is an immutable append-only log; insert a new row instead of modifying history';
      END; $$;


ALTER FUNCTION operations.reject_job_part_usage_mutation() OWNER TO postgres;

--
-- Name: trg_work_sessions_recompute_wo_status(); Type: FUNCTION; Schema: operations; Owner: postgres
--

CREATE FUNCTION operations.trg_work_sessions_recompute_wo_status() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        IF NEW.work_order_id IS NOT NULL AND NEW.check_out_at IS NOT NULL AND OLD.check_out_at IS NULL THEN
          PERFORM operations.recompute_work_order_status(NEW.work_order_id);
        END IF;
        RETURN NEW;
      END; $$;


ALTER FUNCTION operations.trg_work_sessions_recompute_wo_status() OWNER TO postgres;

--
-- Name: guard_po_line_receiving(); Type: FUNCTION; Schema: procurement; Owner: postgres
--

CREATE FUNCTION procurement.guard_po_line_receiving() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE v_po_status procurement.po_status;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.quantity_received > 0 THEN
      RAISE EXCEPTION 'Cannot delete purchase_order_line %; it has already received stock (quantity_received=%). Cancel the purchase order instead.', OLD.id, OLD.quantity_received USING ERRCODE = 'IV003';
    END IF;
    RETURN OLD;
  END IF;

  -- UPDATE
  IF NEW.quantity_received < OLD.quantity_received THEN
    RAISE EXCEPTION 'quantity_received cannot decrease (% -> %) on purchase_order_line %; stock movements already posted for the received quantity are irreversible', OLD.quantity_received, NEW.quantity_received, OLD.id USING ERRCODE = 'IV004';
  END IF;

  IF NEW.purchase_order_id IS DISTINCT FROM OLD.purchase_order_id AND OLD.quantity_received > 0 THEN
    RAISE EXCEPTION 'Cannot reassign purchase_order_line % to another purchase order; it has already received stock', OLD.id USING ERRCODE = 'IV004';
  END IF;

  IF NEW.quantity_received > OLD.quantity_received THEN
    SELECT status INTO v_po_status FROM procurement.purchase_orders WHERE id = NEW.purchase_order_id;
    IF v_po_status = 'cancelled' THEN
      RAISE EXCEPTION 'Cannot receive against purchase_order_line %; parent purchase order is cancelled', NEW.id USING ERRCODE = 'IV003';
    END IF;

    IF NEW.item_id IS NOT NULL
       AND COALESCE(current_setting('app.receipt_posting', true), 'off') <> 'on' THEN
      RAISE EXCEPTION 'purchase_order_line % is a stock line: its quantity_received only increases when an inventory.purchase_receipts row naming it (po_line_id) is completed', NEW.id USING ERRCODE = 'IV004';
    END IF;
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION procurement.guard_po_line_receiving() OWNER TO postgres;

--
-- Name: purchase_order_lines_after_change(); Type: FUNCTION; Schema: procurement; Owner: postgres
--

CREATE FUNCTION procurement.purchase_order_lines_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM procurement.recompute_po_subtotal(OLD.purchase_order_id);
    RETURN OLD;
  END IF;
  PERFORM procurement.recompute_po_subtotal(NEW.purchase_order_id);
  IF TG_OP = 'UPDATE' AND NEW.purchase_order_id IS DISTINCT FROM OLD.purchase_order_id THEN
    PERFORM procurement.recompute_po_subtotal(OLD.purchase_order_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION procurement.purchase_order_lines_after_change() OWNER TO postgres;

--
-- Name: recompute_po_subtotal(uuid); Type: FUNCTION; Schema: procurement; Owner: postgres
--

CREATE FUNCTION procurement.recompute_po_subtotal(p_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE procurement.purchase_orders
  SET subtotal = COALESCE((SELECT SUM(total) FROM procurement.purchase_order_lines WHERE purchase_order_id = p_id), 0)
  WHERE id = p_id;
END; $$;


ALTER FUNCTION procurement.recompute_po_subtotal(p_id uuid) OWNER TO postgres;

--
-- Name: recompute_supplier_quote_subtotal(uuid); Type: FUNCTION; Schema: procurement; Owner: postgres
--

CREATE FUNCTION procurement.recompute_supplier_quote_subtotal(p_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE procurement.supplier_quotes
  SET subtotal = COALESCE((SELECT SUM(total) FROM procurement.supplier_quote_lines WHERE supplier_quote_id = p_id), 0)
  WHERE id = p_id;
END; $$;


ALTER FUNCTION procurement.recompute_supplier_quote_subtotal(p_id uuid) OWNER TO postgres;

--
-- Name: supplier_quote_lines_after_change(); Type: FUNCTION; Schema: procurement; Owner: postgres
--

CREATE FUNCTION procurement.supplier_quote_lines_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM procurement.recompute_supplier_quote_subtotal(OLD.supplier_quote_id);
    RETURN OLD;
  END IF;
  PERFORM procurement.recompute_supplier_quote_subtotal(NEW.supplier_quote_id);
  IF TG_OP = 'UPDATE' AND NEW.supplier_quote_id IS DISTINCT FROM OLD.supplier_quote_id THEN
    PERFORM procurement.recompute_supplier_quote_subtotal(OLD.supplier_quote_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION procurement.supplier_quote_lines_after_change() OWNER TO postgres;

--
-- Name: sync_po_status_from_receiving(); Type: FUNCTION; Schema: procurement; Owner: postgres
--

CREATE FUNCTION procurement.sync_po_status_from_receiving() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_po_id uuid := COALESCE(NEW.purchase_order_id, OLD.purchase_order_id);
  v_total numeric(12,3);
  v_received numeric(12,3);
BEGIN
  SELECT SUM(quantity), SUM(quantity_received) INTO v_total, v_received
  FROM procurement.purchase_order_lines WHERE purchase_order_id = v_po_id;

  UPDATE procurement.purchase_orders
  SET status = CASE
    WHEN v_total IS NULL OR v_total = 0 THEN status
    WHEN v_received >= v_total THEN 'received'::procurement.po_status
    WHEN v_received > 0 THEN 'partially_received'::procurement.po_status
    ELSE status
  END
  WHERE id = v_po_id AND status <> 'cancelled';

  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION procurement.sync_po_status_from_receiving() OWNER TO postgres;

--
-- Name: invoice_lines_after_change(); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.invoice_lines_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM sales.recompute_invoice_subtotal(OLD.invoice_id);
    RETURN OLD;
  END IF;
  PERFORM sales.recompute_invoice_subtotal(NEW.invoice_id);
  IF TG_OP = 'UPDATE' AND NEW.invoice_id IS DISTINCT FROM OLD.invoice_id THEN
    PERFORM sales.recompute_invoice_subtotal(OLD.invoice_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION sales.invoice_lines_after_change() OWNER TO postgres;

--
-- Name: quotation_lines_after_change(); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.quotation_lines_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM sales.recompute_quotation_subtotal(OLD.quotation_id);
    RETURN OLD;
  END IF;
  PERFORM sales.recompute_quotation_subtotal(NEW.quotation_id);
  IF TG_OP = 'UPDATE' AND NEW.quotation_id IS DISTINCT FROM OLD.quotation_id THEN
    PERFORM sales.recompute_quotation_subtotal(OLD.quotation_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION sales.quotation_lines_after_change() OWNER TO postgres;

--
-- Name: recompute_invoice_subtotal(uuid); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.recompute_invoice_subtotal(p_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE sales.invoices
  SET subtotal = COALESCE((SELECT SUM(total) FROM sales.invoice_lines WHERE invoice_id = p_id), 0)
  WHERE id = p_id;
END; $$;


ALTER FUNCTION sales.recompute_invoice_subtotal(p_id uuid) OWNER TO postgres;

--
-- Name: recompute_quotation_subtotal(uuid); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.quotations_compute_totals() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.discount_amount := CASE
    WHEN NEW.discount_type = 'percent'::sales.discount_type THEN round(((NEW.subtotal * COALESCE(NEW.discount_value, (0)::numeric)) / (100)::numeric), 2)
    ELSE COALESCE(NEW.discount_value, (0)::numeric)
  END;
  NEW.tax_amount := round((((NEW.subtotal - NEW.discount_amount) * COALESCE(NEW.tax_rate, (0)::numeric)) / (100)::numeric), 2);
  NEW.total := (NEW.subtotal - NEW.discount_amount) + NEW.tax_amount;
  RETURN NEW;
END;
$$;


ALTER FUNCTION sales.quotations_compute_totals() OWNER TO postgres;

--
-- Name: recompute_quotation_subtotal(uuid); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.recompute_quotation_subtotal(p_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_parts numeric(14,2);
  v_shipping numeric(14,2);
  v_import_tax numeric(14,2);
  v_ctl numeric(14,2);
  v_subtotal numeric(14,2);
BEGIN
  SELECT
    COALESCE(SUM(total) FILTER (WHERE line_type IN ('stock', 'external', 'other')), 0),
    COALESCE(SUM(total) FILTER (WHERE line_type = 'shipping'), 0),
    COALESCE(SUM(total) FILTER (WHERE line_type = 'import_tax'), 0),
    COALESCE(SUM(total) FILTER (WHERE line_type = 'ctl'), 0),
    COALESCE(SUM(total), 0)
  INTO v_parts, v_shipping, v_import_tax, v_ctl, v_subtotal
  FROM sales.quotation_lines
  WHERE quotation_id = p_id;

  UPDATE sales.quotations
  SET parts_subtotal = v_parts,
      shipping_total = v_shipping,
      import_tax_total = v_import_tax,
      ctl_total = v_ctl,
      subtotal = v_subtotal
  WHERE id = p_id;
END;
$$;


ALTER FUNCTION sales.recompute_quotation_subtotal(p_id uuid) OWNER TO postgres;

--
-- Name: recompute_recurring_template_subtotal(uuid); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.recompute_recurring_template_subtotal(p_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE sales.recurring_invoice_templates
  SET subtotal = COALESCE((SELECT SUM(total) FROM sales.recurring_invoice_template_lines WHERE template_id = p_id), 0)
  WHERE id = p_id;
END; $$;


ALTER FUNCTION sales.recompute_recurring_template_subtotal(p_id uuid) OWNER TO postgres;

--
-- Name: recurring_template_lines_after_change(); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.recurring_template_lines_after_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM sales.recompute_recurring_template_subtotal(OLD.template_id);
    RETURN OLD;
  END IF;
  PERFORM sales.recompute_recurring_template_subtotal(NEW.template_id);
  IF TG_OP = 'UPDATE' AND NEW.template_id IS DISTINCT FROM OLD.template_id THEN
    PERFORM sales.recompute_recurring_template_subtotal(OLD.template_id);
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION sales.recurring_template_lines_after_change() OWNER TO postgres;

--
-- Name: reject_payment_mutation(); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.reject_payment_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'sales.payments is append-only; correct a payment by inserting a reversal row referencing reverses_payment_id';
END; $$;


ALTER FUNCTION sales.reject_payment_mutation() OWNER TO postgres;

--
-- Name: sync_invoice_status_from_payments(); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.sync_invoice_status_from_payments() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_total numeric(14,2);
  v_current_status sales.invoice_status;
  v_paid numeric(14,2);
BEGIN
  SELECT total, status INTO v_total, v_current_status FROM sales.invoices WHERE id = NEW.invoice_id;
  IF v_current_status NOT IN ('sent','partially_paid','overdue','paid') THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(SUM(amount),0) INTO v_paid FROM sales.payments WHERE invoice_id = NEW.invoice_id;

  UPDATE sales.invoices
  SET status = CASE
    WHEN v_total > 0 AND v_paid >= v_total THEN 'paid'::sales.invoice_status
    WHEN v_current_status = 'overdue' THEN 'overdue'::sales.invoice_status
    WHEN v_paid > 0 THEN 'partially_paid'::sales.invoice_status
    ELSE 'sent'::sales.invoice_status
  END
  WHERE id = NEW.invoice_id;
  RETURN NEW;
END; $$;


ALTER FUNCTION sales.sync_invoice_status_from_payments() OWNER TO postgres;

--
-- Name: sync_recurring_template_generated_count(); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.sync_recurring_template_generated_count() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.recurring_template_id IS NOT NULL THEN
    UPDATE sales.recurring_invoice_templates
    SET generated_count = (SELECT COUNT(*) FROM sales.invoices WHERE recurring_template_id = NEW.recurring_template_id),
        last_generated_date = NEW.issue_date
    WHERE id = NEW.recurring_template_id;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION sales.sync_recurring_template_generated_count() OWNER TO postgres;

--
-- Name: validate_payment_reversal(); Type: FUNCTION; Schema: sales; Owner: postgres
--

CREATE FUNCTION sales.validate_payment_reversal() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE v_original_invoice_id uuid;
BEGIN
  IF NEW.reverses_payment_id IS NOT NULL THEN
    SELECT invoice_id INTO v_original_invoice_id FROM sales.payments WHERE id = NEW.reverses_payment_id;
    IF v_original_invoice_id IS DISTINCT FROM NEW.invoice_id THEN
      RAISE EXCEPTION 'A payment reversal must reference a payment on the same invoice (reverses_payment_id % belongs to invoice %, not %)', NEW.reverses_payment_id, v_original_invoice_id, NEW.invoice_id;
    END IF;
  END IF;
  RETURN NEW;
END; $$;


ALTER FUNCTION sales.validate_payment_reversal() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: accounts; Type: TABLE; Schema: accounting; Owner: postgres
--

CREATE TABLE accounting.accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    type accounting.account_type NOT NULL,
    subtype text,
    description text,
    parent_id uuid,
    is_active boolean DEFAULT true NOT NULL,
    balance numeric(14,2) DEFAULT 0 NOT NULL,
    normal_balance accounting.normal_balance NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE accounting.accounts OWNER TO postgres;

--
-- Name: budget_categories; Type: TABLE; Schema: accounting; Owner: postgres
--

CREATE TABLE accounting.budget_categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    budget_id uuid NOT NULL,
    name text NOT NULL,
    type accounting.budget_category_type NOT NULL,
    planned_amount numeric(14,2) NOT NULL,
    notes text,
    account_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE accounting.budget_categories OWNER TO postgres;

--
-- Name: budgets; Type: TABLE; Schema: accounting; Owner: postgres
--

CREATE TABLE accounting.budgets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    period accounting.budget_period NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    status accounting.budget_status DEFAULT 'draft'::accounting.budget_status NOT NULL,
    project_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_budgets_end_after_start CHECK ((end_date >= start_date))
);


ALTER TABLE accounting.budgets OWNER TO postgres;

--
-- Name: journal_entries; Type: TABLE; Schema: accounting; Owner: postgres
--

CREATE TABLE accounting.journal_entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    entry_number text NOT NULL,
    date date NOT NULL,
    description text NOT NULL,
    reference text,
    source_type text,
    source_id uuid,
    total_debit numeric(14,2) DEFAULT 0 NOT NULL,
    total_credit numeric(14,2) DEFAULT 0 NOT NULL,
    status accounting.journal_entry_status DEFAULT 'draft'::accounting.journal_entry_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_journal_entries_balanced CHECK (((status = 'draft'::accounting.journal_entry_status) OR (total_debit = total_credit)))
);


ALTER TABLE accounting.journal_entries OWNER TO postgres;

--
-- Name: journal_entry_lines; Type: TABLE; Schema: accounting; Owner: postgres
--

CREATE TABLE accounting.journal_entry_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    journal_entry_id uuid NOT NULL,
    account_id uuid NOT NULL,
    debit numeric(14,2) DEFAULT 0 NOT NULL,
    credit numeric(14,2) DEFAULT 0 NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_line_nonnegative CHECK (((debit >= (0)::numeric) AND (credit >= (0)::numeric))),
    CONSTRAINT chk_line_not_both CHECK ((NOT ((debit > (0)::numeric) AND (credit > (0)::numeric))))
);


ALTER TABLE accounting.journal_entry_lines OWNER TO postgres;

--
-- Name: petty_cash; Type: TABLE; Schema: accounting; Owner: postgres
--

CREATE TABLE accounting.petty_cash (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    date date NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    amount numeric(14,2) NOT NULL,
    type accounting.petty_cash_type NOT NULL,
    payment_method text NOT NULL,
    project_id uuid,
    receipt_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE accounting.petty_cash OWNER TO postgres;

--
-- Name: assets; Type: TABLE; Schema: assets; Owner: postgres
--

CREATE TABLE assets.assets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    asset_tag text NOT NULL,
    category text NOT NULL,
    description text,
    serial_number text,
    brand text,
    model text,
    purchase_date date,
    purchase_price numeric(14,2),
    current_value numeric(14,2),
    depreciation_rate numeric(5,2),
    location text,
    assigned_to uuid,
    status assets.asset_status DEFAULT 'active'::assets.asset_status NOT NULL,
    condition assets.asset_condition DEFAULT 'good'::assets.asset_condition NOT NULL,
    warranty_expiry date,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE assets.assets OWNER TO postgres;

--
-- Name: tool_checkouts; Type: TABLE; Schema: assets; Owner: postgres
--

CREATE TABLE assets.tool_checkouts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tool_id uuid NOT NULL,
    borrower_id uuid,
    issued_by_id uuid,
    checked_out_at timestamp with time zone NOT NULL,
    expected_return_at timestamp with time zone NOT NULL,
    returned_at timestamp with time zone,
    return_notes text,
    project_id uuid,
    notes text,
    status assets.tool_checkout_status DEFAULT 'active'::assets.tool_checkout_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE assets.tool_checkouts OWNER TO postgres;

--
-- Name: tool_maintenance; Type: TABLE; Schema: assets; Owner: postgres
--

CREATE TABLE assets.tool_maintenance (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tool_id uuid NOT NULL,
    type assets.tool_maintenance_type NOT NULL,
    status assets.tool_maintenance_status DEFAULT 'scheduled'::assets.tool_maintenance_status NOT NULL,
    description text NOT NULL,
    scheduled_date date NOT NULL,
    completed_date date,
    cost numeric(14,2),
    performed_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_tool_maintenance_completed_after_scheduled CHECK (((completed_date IS NULL) OR (scheduled_date IS NULL) OR (completed_date >= scheduled_date)))
);


ALTER TABLE assets.tool_maintenance OWNER TO postgres;

--
-- Name: tools; Type: TABLE; Schema: assets; Owner: postgres
--

CREATE TABLE assets.tools (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    category text NOT NULL,
    description text,
    brand text,
    model text,
    serial_number text,
    location text,
    purchase_date date,
    purchase_price numeric(14,2),
    current_value numeric(14,2),
    condition assets.asset_condition DEFAULT 'good'::assets.asset_condition NOT NULL,
    status assets.tool_status DEFAULT 'available'::assets.tool_status NOT NULL,
    image_url text,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE assets.tools OWNER TO postgres;

--
-- Name: workflow_rules; Type: TABLE; Schema: automation; Owner: postgres
--

CREATE TABLE automation.workflow_rules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    is_enabled boolean DEFAULT true NOT NULL,
    trigger_event automation.workflow_trigger_event NOT NULL,
    entity_type automation.workflow_entity_type NOT NULL,
    keyword_filter text,
    action_type automation.workflow_action_type NOT NULL,
    action_payload jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE automation.workflow_rules OWNER TO postgres;

--
-- Name: activity_log; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.activity_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_user_id uuid NOT NULL,
    module_id uuid,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text NOT NULL,
    entity_title text,
    description text NOT NULL,
    link text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.activity_log OWNER TO postgres;

--
-- Name: audit_logs; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_user_id uuid,
    module_id uuid,
    action text NOT NULL,
    entity_type text,
    entity_id uuid,
    description text NOT NULL,
    changes jsonb,
    severity core.audit_severity DEFAULT 'info'::core.audit_severity NOT NULL,
    ip_address inet,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.audit_logs OWNER TO postgres;

--
-- Name: departments; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.departments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.departments OWNER TO postgres;

--
-- Name: employees; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.employees (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    employee_code bigint,
    start_date date,
    employment_type core.employment_type,
    employment_status core.employment_status DEFAULT 'active'::core.employment_status NOT NULL,
    end_date date,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.employees OWNER TO postgres;

--
-- Name: modules; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.modules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid
);


ALTER TABLE core.modules OWNER TO postgres;

--
-- Name: notification_preferences; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.notification_preferences (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    module_id uuid NOT NULL,
    channel core.notification_channel NOT NULL,
    is_enabled boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.notification_preferences OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    module_id uuid,
    title text NOT NULL,
    message text NOT NULL,
    type core.notification_type DEFAULT 'info'::core.notification_type NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    link text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid
);


ALTER TABLE core.notifications OWNER TO postgres;

--
-- Name: organization; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.organization (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    legal_name text NOT NULL,
    display_name text NOT NULL,
    tagline text,
    industry text,
    tax_id text,
    currency character(3) DEFAULT 'USD'::bpchar NOT NULL,
    timezone text,
    date_format text,
    fiscal_year_start date,
    logo_url text,
    address text,
    city text,
    state text,
    postal_code text,
    country text,
    phone text,
    email text,
    website text,
    payment_terms text,
    singleton boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid,
    CONSTRAINT chk_organization_singleton_true CHECK ((singleton = true))
);


ALTER TABLE core.organization OWNER TO postgres;

--
-- Name: permissions; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.permissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    module_id uuid NOT NULL,
    action core.permission_action NOT NULL,
    code text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid,
    domain core.permission_domain DEFAULT 'shared'::core.permission_domain NOT NULL
);


ALTER TABLE core.permissions OWNER TO postgres;

--
-- Name: reminders; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.reminders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_by uuid NOT NULL,
    title text NOT NULL,
    description text,
    due_date date NOT NULL,
    due_time time without time zone,
    priority core.reminder_priority DEFAULT 'medium'::core.reminder_priority NOT NULL,
    status core.reminder_status DEFAULT 'pending'::core.reminder_status NOT NULL,
    recurrence core.reminder_recurrence DEFAULT 'none'::core.reminder_recurrence NOT NULL,
    snoozed_until timestamp with time zone,
    completed_at timestamp with time zone,
    notify_via_app boolean DEFAULT true NOT NULL,
    module_id uuid,
    entity_name text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_reminders_done_has_completed_at CHECK (((status <> 'done'::core.reminder_status) OR (completed_at IS NOT NULL))),
    CONSTRAINT chk_reminders_snoozed_has_until CHECK (((status <> 'snoozed'::core.reminder_status) OR (snoozed_until IS NOT NULL)))
);


ALTER TABLE core.reminders OWNER TO postgres;

--
-- Name: role_permissions; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.role_permissions (
    role_id uuid NOT NULL,
    permission_id uuid NOT NULL
);


ALTER TABLE core.role_permissions OWNER TO postgres;

--
-- Name: roles; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    is_system_role boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid,
    department_id uuid
);


ALTER TABLE core.roles OWNER TO postgres;

--
-- Name: user_accounts; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.user_accounts (
    user_id uuid NOT NULL,
    username text NOT NULL,
    password_hash text,
    external_subject text,
    last_login_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.user_accounts OWNER TO postgres;

--
-- Name: user_department_transfers; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.user_department_transfers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    from_department_id uuid NOT NULL,
    to_department_id uuid NOT NULL,
    from_department_name text NOT NULL,
    to_department_name text NOT NULL,
    old_roles jsonb DEFAULT '[]'::jsonb NOT NULL,
    new_roles jsonb DEFAULT '[]'::jsonb NOT NULL,
    transferred_by uuid,
    transferred_at timestamp with time zone DEFAULT now() NOT NULL,
    note text,
    CONSTRAINT chk_transfer_different_department CHECK ((from_department_id <> to_department_id)),
    CONSTRAINT chk_transfer_new_roles_array CHECK ((jsonb_typeof(new_roles) = 'array'::text)),
    CONSTRAINT chk_transfer_old_roles_array CHECK ((jsonb_typeof(old_roles) = 'array'::text))
);


ALTER TABLE core.user_department_transfers OWNER TO postgres;

--
-- Name: user_invites; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.user_invites (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    role_id uuid,
    token text NOT NULL,
    status core.invite_status DEFAULT 'pending'::core.invite_status NOT NULL,
    invited_by uuid NOT NULL,
    accepted_user_id uuid,
    expires_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.user_invites OWNER TO postgres;

--
-- Name: user_profiles; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.user_profiles (
    user_id uuid NOT NULL,
    first_name text,
    last_name text,
    email text,
    phone text,
    avatar_path text,
    address text,
    city text,
    country text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.user_profiles OWNER TO postgres;

--
-- Name: user_roles; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.user_roles (
    user_id uuid NOT NULL,
    role_id uuid NOT NULL,
    assigned_at timestamp with time zone DEFAULT now() NOT NULL,
    assigned_by uuid
);


ALTER TABLE core.user_roles OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    external_subject text,
    name text,
    email text,
    phone text,
    profile text,
    is_active boolean DEFAULT true NOT NULL,
    last_login_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    password_hash text,
    employee_code bigint,
    department text,
    address text,
    city text,
    country text,
    start_date date,
    employment_type core.employment_type,
    username text,
    access_scope core.user_access_scope,
    department_id uuid
);


ALTER TABLE core.users OWNER TO postgres;

--
-- Name: clients; Type: TABLE; Schema: crm; Owner: postgres
--

CREATE TABLE crm.clients (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    company_name text,
    email text,
    phone text,
    address text,
    city text,
    country text,
    website text,
    industry text,
    status crm.client_status DEFAULT 'lead'::crm.client_status NOT NULL,
    pipeline_stage crm.pipeline_stage DEFAULT 'new'::crm.pipeline_stage NOT NULL,
    tags text[],
    assigned_to uuid,
    deal_value numeric(14,2),
    last_contact_date date,
    next_follow_up_date date,
    source text,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE crm.clients OWNER TO postgres;

--
-- Name: contacts; Type: TABLE; Schema: crm; Owner: postgres
--

CREATE TABLE crm.contacts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    client_id uuid NOT NULL,
    name text NOT NULL,
    title text,
    email text,
    phone text,
    is_primary boolean DEFAULT false NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE crm.contacts OWNER TO postgres;

--
-- Name: interactions; Type: TABLE; Schema: crm; Owner: postgres
--

CREATE TABLE crm.interactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    client_id uuid NOT NULL,
    contact_id uuid,
    type crm.interaction_type NOT NULL,
    occurred_on date NOT NULL,
    summary text NOT NULL,
    outcome text,
    next_action text,
    next_action_date date,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE crm.interactions OWNER TO postgres;

--
-- Name: doc_templates; Type: TABLE; Schema: documents; Owner: postgres
--

CREATE TABLE documents.doc_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    category text NOT NULL,
    description text,
    content text NOT NULL,
    variables jsonb DEFAULT '[]'::jsonb NOT NULL,
    usage_count integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE documents.doc_templates OWNER TO postgres;

--
-- Name: generated_docs; Type: TABLE; Schema: documents; Owner: postgres
--

CREATE TABLE documents.generated_docs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    template_id uuid NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    variable_values jsonb DEFAULT '[]'::jsonb NOT NULL,
    generated_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE documents.generated_docs OWNER TO postgres;

--
-- Name: shared_documents; Type: TABLE; Schema: documents; Owner: postgres
--

CREATE TABLE documents.shared_documents (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    editor_doc_id text NOT NULL,
    entity_type documents.shared_document_entity_type,
    entity_id text,
    entity_title text,
    last_edited_by uuid,
    last_edited_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE documents.shared_documents OWNER TO postgres;

--
-- Name: vehicle_logs; Type: TABLE; Schema: fleet; Owner: postgres
--

CREATE TABLE fleet.vehicle_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vehicle_id uuid NOT NULL,
    type fleet.vehicle_log_type NOT NULL,
    date date NOT NULL,
    odometer integer NOT NULL,
    description text NOT NULL,
    cost numeric(14,2),
    litres numeric(8,2),
    price_per_litre numeric(8,2),
    fuel_station text,
    destination text,
    distance_km numeric(8,2),
    driver_id uuid,
    purpose text,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE fleet.vehicle_logs OWNER TO postgres;

--
-- Name: vehicles; Type: TABLE; Schema: fleet; Owner: postgres
--

CREATE TABLE fleet.vehicles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    registration_number text NOT NULL,
    make text NOT NULL,
    model text NOT NULL,
    year integer NOT NULL,
    color text,
    vin text,
    fuel_type fleet.fuel_type NOT NULL,
    status fleet.vehicle_status DEFAULT 'active'::fleet.vehicle_status NOT NULL,
    assigned_driver_id uuid,
    odometer integer DEFAULT 0 NOT NULL,
    purchase_date date,
    purchase_cost numeric(14,2),
    insurance_expiry date,
    road_tax_expiry date,
    inspection_expiry date,
    next_service_due date,
    next_service_odometer integer,
    notes text,
    image_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE fleet.vehicles OWNER TO postgres;

--
-- Name: attendance_photo_uploads; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.attendance_photo_uploads (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    upload_request_id uuid NOT NULL,
    storage_key text NOT NULL,
    content_sha256 text NOT NULL,
    mime_type text NOT NULL,
    status text DEFAULT 'reserved'::text NOT NULL,
    owner_token uuid NOT NULL,
    lease_generation integer DEFAULT 1 NOT NULL,
    lease_expires_at timestamp with time zone NOT NULL,
    reserved_at timestamp with time zone DEFAULT now() NOT NULL,
    completed_at timestamp with time zone,
    CONSTRAINT chk_attendance_photo_uploads_generation_positive CHECK ((lease_generation >= 1)),
    CONSTRAINT chk_attendance_photo_uploads_status CHECK ((status = ANY (ARRAY['reserved'::text, 'completed'::text])))
);


ALTER TABLE hr.attendance_photo_uploads OWNER TO postgres;

--
-- Name: attendance_records; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.attendance_records (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    date date NOT NULL,
    status hr.attendance_status NOT NULL,
    check_in_at timestamp with time zone,
    check_out_at timestamp with time zone,
    hours_worked numeric(6,2) GENERATED ALWAYS AS ((EXTRACT(epoch FROM (check_out_at - check_in_at)) / 3600.0)) STORED,
    overtime_hours numeric(6,2),
    leave_type text,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_attendance_checkin_required_when_present CHECK (((status <> ALL (ARRAY['present'::hr.attendance_status, 'late'::hr.attendance_status, 'half_day'::hr.attendance_status])) OR (check_in_at IS NOT NULL))),
    CONSTRAINT chk_attendance_checkout_after_checkin CHECK (((check_out_at IS NULL) OR (check_out_at > check_in_at)))
);


ALTER TABLE hr.attendance_records OWNER TO postgres;

--
-- Name: attendance_windows; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.attendance_windows (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    kind character varying NOT NULL,
    from_time time without time zone NOT NULL,
    until_time time without time zone NOT NULL,
    reference_time time without time zone,
    grace_minutes integer DEFAULT 0,
    sort_order integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_attendance_windows_kind CHECK (((kind)::text = ANY ((ARRAY['in'::character varying, 'lunch'::character varying, 'out'::character varying])::text[]))),
    CONSTRAINT chk_attendance_windows_time_order CHECK ((from_time < until_time))
);


ALTER TABLE hr.attendance_windows OWNER TO postgres;

--
-- Name: certifications; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.certifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    member_id uuid,
    cert_name text NOT NULL,
    cert_number text,
    issuing_body text NOT NULL,
    category hr.certification_category NOT NULL,
    issue_date date NOT NULL,
    expiry_date date,
    status hr.certification_status DEFAULT 'active'::hr.certification_status NOT NULL,
    document_url text,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE hr.certifications OWNER TO postgres;

--
-- Name: clock_attendance; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.clock_attendance (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    clock_type hr.clock_type NOT NULL,
    "timestamp" timestamp with time zone NOT NULL,
    selfie_storage_key text,
    latitude numeric(9,6),
    longitude numeric(9,6),
    accuracy numeric(8,2),
    biometric_verified boolean DEFAULT false NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    working_schedule_id uuid,
    late_minutes numeric(6,2),
    early_departure_minutes numeric(6,2),
    overtime_minutes numeric(6,2),
    checkout_type hr.checkout_type
);


ALTER TABLE hr.clock_attendance OWNER TO postgres;

--
-- Name: company_holidays; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.company_holidays (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    holiday_date date NOT NULL,
    name text NOT NULL,
    holiday_type hr.holiday_type DEFAULT 'public'::hr.holiday_type NOT NULL,
    is_paid boolean DEFAULT true NOT NULL,
    ot_rule hr.holiday_ot_rule DEFAULT 'hourly'::hr.holiday_ot_rule NOT NULL,
    ot_multiplier numeric(5,2),
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_holiday_ot_multiplier CHECK (((ot_multiplier IS NULL) OR (ot_multiplier > (0)::numeric)))
);


ALTER TABLE hr.company_holidays OWNER TO postgres;

--
-- Name: company_working_schedule_days; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.company_working_schedule_days (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    schedule_id uuid NOT NULL,
    day_of_week smallint NOT NULL,
    is_working_day boolean DEFAULT true NOT NULL,
    start_time time without time zone,
    end_time time without time zone,
    hours_per_day numeric(4,2),
    CONSTRAINT chk_company_day_times CHECK ((((is_working_day = false) AND (start_time IS NULL) AND (end_time IS NULL) AND (hours_per_day IS NULL)) OR ((is_working_day = true) AND (start_time IS NOT NULL) AND (end_time IS NOT NULL) AND (end_time > start_time) AND (hours_per_day IS NOT NULL) AND (hours_per_day > (0)::numeric) AND (hours_per_day <= (24)::numeric)))),
    CONSTRAINT company_working_schedule_days_day_of_week_check CHECK (((day_of_week >= 0) AND (day_of_week <= 6)))
);


ALTER TABLE hr.company_working_schedule_days OWNER TO postgres;

--
-- Name: company_working_schedules; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.company_working_schedules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    effective_date date NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE hr.company_working_schedules OWNER TO postgres;

--
-- Name: compensation; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.compensation (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    compensation_type hr.compensation_type NOT NULL,
    base_salary numeric(14,2) NOT NULL,
    payment_frequency hr.payment_frequency DEFAULT 'monthly'::hr.payment_frequency NOT NULL,
    effective_date date NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_compensation_base_salary_nonnegative CHECK ((base_salary >= (0)::numeric))
);


ALTER TABLE hr.compensation OWNER TO postgres;

--
-- Name: device_scans; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.device_scans (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    device_id text NOT NULL,
    machine_no integer NOT NULL,
    device_user_code bigint NOT NULL,
    user_id uuid,
    scanned_at timestamp with time zone NOT NULL,
    received_at timestamp with time zone NOT NULL,
    work_date date NOT NULL,
    window_code text,
    counted boolean NOT NULL,
    not_counted_reason text,
    flag text,
    late_minutes integer,
    early_leave_minutes integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    source character varying(20) DEFAULT 'fingerprint'::character varying NOT NULL,
    client_request_id uuid,
    latitude double precision,
    longitude double precision,
    accuracy double precision,
    over_time integer,
    photo_storage_key text,
    CONSTRAINT chk_device_scans_accuracy_nonnegative CHECK (((accuracy IS NULL) OR ((accuracy >= (0)::double precision) AND (accuracy < 'Infinity'::double precision)))),
    CONSTRAINT chk_device_scans_app_requires_client_request_id CHECK ((((source)::text <> 'app'::text) OR (client_request_id IS NOT NULL))),
    CONSTRAINT chk_device_scans_flag CHECK ((flag = 'first_scan_not_in_entry_window'::text)),
    CONSTRAINT chk_device_scans_latitude_range CHECK (((latitude IS NULL) OR ((latitude >= ('-90'::integer)::double precision) AND (latitude <= (90)::double precision)))),
    CONSTRAINT chk_device_scans_longitude_range CHECK (((longitude IS NULL) OR ((longitude >= ('-180'::integer)::double precision) AND (longitude <= (180)::double precision)))),
    CONSTRAINT chk_device_scans_not_counted_reason CHECK ((not_counted_reason = ANY (ARRAY['duplicate_in_window'::text, 'outside_window'::text, 'unmatched_employee_code'::text, 'inactive_employee'::text]))),
    CONSTRAINT chk_device_scans_source CHECK (((source)::text = ANY ((ARRAY['fingerprint'::character varying, 'app'::character varying])::text[])))
);


ALTER TABLE hr.device_scans OWNER TO postgres;

--
-- Name: expense_claim_items; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.expense_claim_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    expense_claim_id uuid NOT NULL,
    description text NOT NULL,
    amount numeric(14,2) NOT NULL,
    category text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE hr.expense_claim_items OWNER TO postgres;

--
-- Name: expense_claims; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.expense_claims (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    date date NOT NULL,
    category text NOT NULL,
    total_amount numeric(14,2) DEFAULT 0 NOT NULL,
    currency character(3),
    description text,
    project_id uuid,
    payment_method text NOT NULL,
    receipt_url text,
    status hr.expense_claim_status DEFAULT 'draft'::hr.expense_claim_status NOT NULL,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    review_note text,
    approver_signature text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    submitter_id uuid
);


ALTER TABLE hr.expense_claims OWNER TO postgres;

--
-- Name: leave_balance_adjustments; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.leave_balance_adjustments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    year integer NOT NULL,
    leave_type hr.leave_balance_category NOT NULL,
    amount numeric(6,2) NOT NULL,
    reason text NOT NULL,
    related_leave_request_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE hr.leave_balance_adjustments OWNER TO postgres;

--
-- Name: leave_balances; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.leave_balances (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    year integer NOT NULL,
    annual numeric(5,2) DEFAULT 0 NOT NULL,
    sick numeric(5,2) DEFAULT 0 NOT NULL,
    other numeric(5,2) DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid
);


ALTER TABLE hr.leave_balances OWNER TO postgres;

--
-- Name: leave_requests; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.leave_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid,
    type hr.leave_type NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    days numeric(5,2) NOT NULL,
    reason text,
    status hr.leave_status DEFAULT 'pending'::hr.leave_status NOT NULL,
    reviewed_by uuid,
    review_note text,
    approver_signature text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    payroll_treatment hr.leave_payroll_treatment,
    CONSTRAINT chk_leave_requests_end_after_start CHECK ((end_date >= start_date)),
    CONSTRAINT chk_leave_requests_payroll_treatment_requires_approval CHECK ((((status = 'approved'::hr.leave_status) AND (payroll_treatment IS NOT NULL)) OR ((status <> 'approved'::hr.leave_status) AND (payroll_treatment IS NULL))))
);


ALTER TABLE hr.leave_requests OWNER TO postgres;

--
-- Name: payroll_calculation_snapshots; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.payroll_calculation_snapshots (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    payroll_record_id uuid NOT NULL,
    working_schedule_id uuid,
    policy_settings_id uuid,
    working_days_per_week_used smallint,
    hours_per_day_used numeric(4,2),
    working_days_in_period numeric(5,2) NOT NULL,
    expected_hours numeric(8,2) NOT NULL,
    actual_hours numeric(8,2) NOT NULL,
    overtime_hours numeric(8,2) DEFAULT 0 NOT NULL,
    overtime_rate_multiplier_used numeric(5,2),
    paid_leave_days numeric(5,2) DEFAULT 0 NOT NULL,
    unpaid_leave_days numeric(5,2) DEFAULT 0 NOT NULL,
    absent_days numeric(5,2) DEFAULT 0 NOT NULL,
    social_security_eligible boolean DEFAULT false NOT NULL,
    social_security_rate_used numeric(6,4),
    social_security_base_used numeric(14,2),
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE hr.payroll_calculation_snapshots OWNER TO postgres;

--
-- Name: payroll_components; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.payroll_components (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    component_type hr.payroll_component_type NOT NULL,
    is_statutory boolean DEFAULT false NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE hr.payroll_components OWNER TO postgres;

--
-- Name: payroll_line_items; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.payroll_line_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    payroll_record_id uuid NOT NULL,
    component_id uuid,
    component_code_snapshot text NOT NULL,
    component_name_snapshot text NOT NULL,
    component_type hr.payroll_component_type NOT NULL,
    amount numeric(14,2) NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE hr.payroll_line_items OWNER TO postgres;

--
-- Name: payroll_periods; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.payroll_periods (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    period_start date NOT NULL,
    period_end date NOT NULL,
    status hr.payroll_period_status DEFAULT 'draft'::hr.payroll_period_status NOT NULL,
    calculation_date timestamp with time zone,
    reviewed_at timestamp with time zone,
    reviewed_by uuid,
    approved_at timestamp with time zone,
    approved_by uuid,
    paid_at timestamp with time zone,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_payroll_periods_end_after_start CHECK ((period_end >= period_start))
);


ALTER TABLE hr.payroll_periods OWNER TO postgres;

--
-- Name: payroll_policy_settings; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.payroll_policy_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    effective_date date NOT NULL,
    social_security_employee_rate numeric(6,4),
    social_security_employer_rate numeric(6,4),
    social_security_salary_cap numeric(14,2),
    social_security_eligible_employment_types text[] DEFAULT ARRAY['full_time'::text] CONSTRAINT payroll_policy_settings_social_security_eligible_emplo_not_null NOT NULL,
    overtime_rate_multiplier numeric(5,2),
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    ot_weekday_multiplier numeric(5,2),
    ot_holiday_multiplier numeric(5,2),
    CONSTRAINT chk_payroll_policy_ot_holiday CHECK (((ot_holiday_multiplier IS NULL) OR (ot_holiday_multiplier > (0)::numeric))),
    CONSTRAINT chk_payroll_policy_ot_multiplier CHECK (((overtime_rate_multiplier IS NULL) OR (overtime_rate_multiplier > (0)::numeric))),
    CONSTRAINT chk_payroll_policy_ot_weekday CHECK (((ot_weekday_multiplier IS NULL) OR (ot_weekday_multiplier > (0)::numeric))),
    CONSTRAINT chk_payroll_policy_sso_employee_rate CHECK (((social_security_employee_rate IS NULL) OR ((social_security_employee_rate >= (0)::numeric) AND (social_security_employee_rate <= (1)::numeric)))),
    CONSTRAINT chk_payroll_policy_sso_employer_rate CHECK (((social_security_employer_rate IS NULL) OR ((social_security_employer_rate >= (0)::numeric) AND (social_security_employer_rate <= (1)::numeric))))
);


ALTER TABLE hr.payroll_policy_settings OWNER TO postgres;

--
-- Name: payroll_records; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.payroll_records (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    department text,
    role text,
    payroll_period_id uuid,
    pay_period_start date NOT NULL,
    pay_period_end date NOT NULL,
    pay_date date NOT NULL,
    pay_type hr.pay_type NOT NULL,
    basic_pay numeric(14,2) NOT NULL,
    overtime numeric(14,2),
    bonus numeric(14,2),
    commission numeric(14,2),
    allowances numeric(14,2),
    gross_pay numeric(14,2) GENERATED ALWAYS AS (((((COALESCE(basic_pay, (0)::numeric) + COALESCE(overtime, (0)::numeric)) + COALESCE(bonus, (0)::numeric)) + COALESCE(commission, (0)::numeric)) + COALESCE(allowances, (0)::numeric))) STORED,
    tax_deduction numeric(14,2),
    social_security numeric(14,2),
    health_insurance numeric(14,2),
    other_deductions numeric(14,2),
    total_deductions numeric(14,2) GENERATED ALWAYS AS ((((COALESCE(tax_deduction, (0)::numeric) + COALESCE(social_security, (0)::numeric)) + COALESCE(health_insurance, (0)::numeric)) + COALESCE(other_deductions, (0)::numeric))) STORED,
    net_pay numeric(14,2) GENERATED ALWAYS AS ((((((COALESCE(basic_pay, (0)::numeric) + COALESCE(overtime, (0)::numeric)) + COALESCE(bonus, (0)::numeric)) + COALESCE(commission, (0)::numeric)) + COALESCE(allowances, (0)::numeric)) - (((COALESCE(tax_deduction, (0)::numeric) + COALESCE(social_security, (0)::numeric)) + COALESCE(health_insurance, (0)::numeric)) + COALESCE(other_deductions, (0)::numeric)))) STORED,
    hours_worked numeric(6,2),
    hourly_rate numeric(14,2),
    status hr.payroll_status DEFAULT 'draft'::hr.payroll_status NOT NULL,
    adjusts_record_id uuid,
    reviewed_at timestamp with time zone,
    reviewed_by uuid,
    approved_at timestamp with time zone,
    approved_by uuid,
    paid_at timestamp with time zone,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_payroll_period CHECK ((pay_period_end >= pay_period_start))
);


ALTER TABLE hr.payroll_records OWNER TO postgres;

--
-- Name: training_participants; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.training_participants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    training_record_id uuid NOT NULL,
    member_id uuid,
    attended boolean DEFAULT false NOT NULL,
    score numeric(5,2),
    passed boolean,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE hr.training_participants OWNER TO postgres;

--
-- Name: training_records; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.training_records (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    category hr.training_category NOT NULL,
    type hr.training_type NOT NULL,
    provider text,
    trainer_id uuid,
    scheduled_date date NOT NULL,
    completed_date date,
    duration_hours numeric(6,2) NOT NULL,
    location text,
    description text,
    status hr.training_status DEFAULT 'scheduled'::hr.training_status NOT NULL,
    max_participants integer,
    cost numeric(14,2),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_training_completed_after_scheduled CHECK (((completed_date IS NULL) OR (scheduled_date IS NULL) OR (completed_date >= scheduled_date)))
);


ALTER TABLE hr.training_records OWNER TO postgres;

--
-- Name: work_assignments; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.work_assignments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    project_id uuid,
    work_order_id uuid,
    scheduled_job_id uuid,
    task_id uuid,
    is_primary boolean DEFAULT false NOT NULL,
    assignment_role text,
    notes text,
    assigned_at timestamp with time zone DEFAULT now() NOT NULL,
    assigned_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_work_assignments_one_target CHECK ((num_nonnulls(project_id, work_order_id, scheduled_job_id, task_id) = 1))
);


ALTER TABLE hr.work_assignments OWNER TO postgres;

--
-- Name: work_progress_updates; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.work_progress_updates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    project_id uuid,
    work_order_id uuid,
    scheduled_job_id uuid,
    task_id uuid,
    progress_percent smallint,
    status text,
    notes text,
    occurred_at timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_work_progress_percent_range CHECK (((progress_percent IS NULL) OR ((progress_percent >= 0) AND (progress_percent <= 100))))
);


ALTER TABLE hr.work_progress_updates OWNER TO postgres;

--
-- Name: work_sessions; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.work_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    project_id uuid,
    work_order_id uuid,
    scheduled_job_id uuid,
    task_id uuid,
    status hr.work_session_status DEFAULT 'active'::hr.work_session_status NOT NULL,
    check_in_at timestamp with time zone DEFAULT now() NOT NULL,
    check_out_at timestamp with time zone,
    duration_minutes numeric(8,2) GENERATED ALWAYS AS (
CASE
    WHEN (check_out_at IS NULL) THEN NULL::numeric
    ELSE (EXTRACT(epoch FROM (check_out_at - check_in_at)) / 60.0)
END) STORED,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    started_at timestamp with time zone,
    check_in_selfie_storage_key text,
    check_in_latitude numeric(9,6),
    check_in_longitude numeric(9,6),
    check_in_accuracy numeric(8,2),
    check_out_selfie_storage_key text,
    check_out_latitude numeric(9,6),
    check_out_longitude numeric(9,6),
    check_out_accuracy numeric(8,2),
    job_status_at_checkout text,
    checkout_type hr.checkout_type DEFAULT 'manual'::hr.checkout_type NOT NULL,
    CONSTRAINT chk_work_sessions_checkout_after_checkin CHECK (((check_out_at IS NULL) OR (check_out_at > check_in_at))),
    CONSTRAINT chk_work_sessions_one_target CHECK ((num_nonnulls(project_id, work_order_id, scheduled_job_id, task_id) = 1)),
    CONSTRAINT chk_work_sessions_started_after_checkin CHECK (((started_at IS NULL) OR (started_at >= check_in_at))),
    CONSTRAINT chk_work_sessions_started_before_checkout CHECK (((started_at IS NULL) OR (check_out_at IS NULL) OR (started_at <= check_out_at)))
);


ALTER TABLE hr.work_sessions OWNER TO postgres;

--
-- Name: working_schedules; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.working_schedules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    employee_id uuid NOT NULL,
    working_days_per_week smallint NOT NULL,
    hours_per_day numeric(4,2) NOT NULL,
    effective_date date NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    start_time time without time zone,
    end_time time without time zone,
    CONSTRAINT chk_working_schedules_days_per_week CHECK (((working_days_per_week >= 1) AND (working_days_per_week <= 7))),
    CONSTRAINT chk_working_schedules_hours_per_day CHECK (((hours_per_day > (0)::numeric) AND (hours_per_day <= (24)::numeric)))
);


ALTER TABLE hr.working_schedules OWNER TO postgres;

--
-- Name: borrow_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.borrow_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    borrow_id uuid NOT NULL,
    item_id uuid NOT NULL,
    lot_id uuid,
    item_unit_id uuid,
    quantity numeric(12,3) NOT NULL,
    quantity_returned numeric(12,3) DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    warehouse_id uuid NOT NULL,
    location_id uuid,
    CONSTRAINT chk_borrow_lines_lot_or_unit CHECK ((((lot_id IS NOT NULL) AND (item_unit_id IS NULL)) OR ((lot_id IS NULL) AND (item_unit_id IS NOT NULL)) OR ((lot_id IS NULL) AND (item_unit_id IS NULL)))),
    CONSTRAINT chk_borrow_lines_returned_not_exceed CHECK ((quantity_returned <= quantity))
);


ALTER TABLE inventory.borrow_lines OWNER TO postgres;

--
-- Name: borrow_records; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.borrow_records (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    borrow_no text NOT NULL,
    borrower_id uuid NOT NULL,
    borrowed_at timestamp with time zone DEFAULT now() NOT NULL,
    due_date date NOT NULL,
    status inventory.borrow_status DEFAULT 'borrowed'::inventory.borrow_status NOT NULL,
    approved_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid
);


ALTER TABLE inventory.borrow_records OWNER TO postgres;

--
-- Name: borrow_returns; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.borrow_returns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    borrow_line_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    condition_on_return text,
    received_by uuid,
    returned_at timestamp with time zone DEFAULT now() NOT NULL,
    notes text,
    location_id uuid,
    CONSTRAINT borrow_returns_quantity_check CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.borrow_returns OWNER TO postgres;

--
-- Name: brands; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.brands (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    abbreviation text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid,
    description text,
    image_url text,
    url text
);


ALTER TABLE inventory.brands OWNER TO postgres;

--
-- Name: companies; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.companies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    tax_id text,
    address text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    code text,
    barcode_letter character(1),
    description text,
    image_url character varying(255),
    logo_url character varying(255)
);


ALTER TABLE inventory.companies OWNER TO postgres;

--
-- Name: item_categories; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.item_categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    parent_id uuid,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    code text
);


ALTER TABLE inventory.item_categories OWNER TO postgres;

--
-- Name: item_equivalent_groups; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.item_equivalent_groups (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid
);


ALTER TABLE inventory.item_equivalent_groups OWNER TO postgres;

--
-- Name: item_lots; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.item_lots (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_id uuid NOT NULL,
    lot_no text NOT NULL,
    manufactured_date date,
    expiry_date date,
    received_date date,
    unit_cost numeric(14,2),
    supplier_id uuid,
    country_of_origin text,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.item_lots OWNER TO postgres;

--
-- Name: item_suppliers; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.item_suppliers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_id uuid NOT NULL,
    supplier_id uuid NOT NULL,
    supplier_part_no text,
    unit_cost numeric(14,2),
    lead_time_days integer,
    is_preferred boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.item_suppliers OWNER TO postgres;

--
-- Name: item_units; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.item_units (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_id uuid NOT NULL,
    serial_no text NOT NULL,
    status inventory.item_unit_status DEFAULT 'in_stock'::inventory.item_unit_status NOT NULL,
    current_warehouse_id uuid,
    current_location_id uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.item_units OWNER TO postgres;

--
-- Name: items; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    part_name text NOT NULL,
    part_no text,
    item_type text DEFAULT 'part'::text NOT NULL,
    barcode text,
    unit_cost numeric(14,2) NOT NULL,
    unit_sell_price numeric(14,2) NOT NULL,
    tax_rate numeric(5,2),
    reorder_point numeric(12,3),
    is_active boolean DEFAULT true NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    company_id uuid NOT NULL,
    category_id uuid,
    unit_id uuid NOT NULL,
    tracking_type inventory.item_tracking_type DEFAULT 'none'::inventory.item_tracking_type NOT NULL,
    equivalent_group_id uuid,
    brand_id uuid,
    CONSTRAINT chk_items_item_type CHECK ((item_type = ANY (ARRAY['part'::text, 'product'::text, 'service'::text, 'tool'::text])))
);


ALTER TABLE inventory.items OWNER TO postgres;

--
-- Name: pending_receipt_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.pending_receipt_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    pending_receipt_id uuid NOT NULL,
    source_part_id uuid,
    part_name text NOT NULL,
    unit text DEFAULT ''::text NOT NULL,
    qty_expected numeric(12,3) NOT NULL,
    qty_received numeric(12,3) DEFAULT 0 NOT NULL,
    unit_weight numeric(12,3) DEFAULT 0 NOT NULL,
    unit_cost numeric(14,2) DEFAULT 0 NOT NULL,
    unit_cost_thb numeric(14,2) DEFAULT 0 NOT NULL,
    item_id uuid,
    status inventory.pending_receipt_status DEFAULT 'pending'::inventory.pending_receipt_status NOT NULL,
    notes text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_pending_line_qty_received CHECK ((qty_received <= qty_expected)),
    CONSTRAINT pending_receipt_lines_qty_expected_check CHECK ((qty_expected > (0)::numeric)),
    CONSTRAINT pending_receipt_lines_qty_received_check CHECK ((qty_received >= (0)::numeric)),
    CONSTRAINT pending_receipt_lines_unit_cost_check CHECK ((unit_cost >= (0)::numeric)),
    CONSTRAINT pending_receipt_lines_unit_cost_thb_check CHECK ((unit_cost_thb >= (0)::numeric)),
    CONSTRAINT pending_receipt_lines_unit_weight_check CHECK ((unit_weight >= (0)::numeric))
);


ALTER TABLE inventory.pending_receipt_lines OWNER TO postgres;

--
-- Name: TABLE pending_receipt_lines; Type: COMMENT; Schema: inventory; Owner: postgres
--

COMMENT ON TABLE inventory.pending_receipt_lines IS 'Stock portion lines only: qty_expected = ExternalPart.stockQty after allocation. item_id null until warehouse maps/creates the item.';


--
-- Name: COLUMN pending_receipt_lines.qty_expected; Type: COMMENT; Schema: inventory; Owner: postgres
--

COMMENT ON COLUMN inventory.pending_receipt_lines.qty_expected IS 'Allocated to stock (hasStockPortion && stockQty). Not quotationQty.';


--
-- Name: COLUMN pending_receipt_lines.unit_cost_thb; Type: COMMENT; Schema: inventory; Owner: postgres
--

COMMENT ON COLUMN inventory.pending_receipt_lines.unit_cost_thb IS 'Snapshot unitCostTHB from the external part at save time.';


--
-- Name: pending_receipts; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.pending_receipts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    source_type inventory.pending_receipt_source NOT NULL,
    source_id uuid NOT NULL,
    external_group_id uuid,
    source_number text,
    source_name text DEFAULT ''::text NOT NULL,
    country text DEFAULT ''::text NOT NULL,
    source_type_label text,
    currency character(3) DEFAULT 'THB'::bpchar NOT NULL,
    exchange_rate numeric(18,8) DEFAULT 1 NOT NULL,
    stock_shipping_before_vat numeric(14,2) DEFAULT 0 NOT NULL,
    stock_shipping_vat numeric(14,2) DEFAULT 0 NOT NULL,
    stock_shipping_total numeric(14,2) DEFAULT 0 NOT NULL,
    total_box_weight numeric(14,4) DEFAULT 0 NOT NULL,
    stock_weight numeric(14,4) DEFAULT 0 NOT NULL,
    stock_weight_ratio numeric(12,8) DEFAULT 0 NOT NULL,
    status inventory.pending_receipt_status DEFAULT 'pending'::inventory.pending_receipt_status NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT pending_receipts_exchange_rate_check CHECK ((exchange_rate > (0)::numeric)),
    CONSTRAINT pending_receipts_stock_shipping_before_vat_check CHECK ((stock_shipping_before_vat >= (0)::numeric)),
    CONSTRAINT pending_receipts_stock_shipping_total_check CHECK ((stock_shipping_total >= (0)::numeric)),
    CONSTRAINT pending_receipts_stock_shipping_vat_check CHECK ((stock_shipping_vat >= (0)::numeric))
);


ALTER TABLE inventory.pending_receipts OWNER TO postgres;

--
-- Name: TABLE pending_receipts; Type: COMMENT; Schema: inventory; Owner: postgres
--

COMMENT ON TABLE inventory.pending_receipts IS 'Buffer header for stock-side allocation from a quotation/store external box. Filled only after allocation math; not a real warehouse receipt.';


--
-- Name: COLUMN pending_receipts.stock_shipping_total; Type: COMMENT; Schema: inventory; Owner: postgres
--

COMMENT ON COLUMN inventory.pending_receipts.stock_shipping_total IS 'Stock share of shipping incl. VAT from computeShippingAllocation().stock.total';


--
-- Name: purchase_receipt_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.purchase_receipt_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    receipt_id uuid NOT NULL,
    item_id uuid NOT NULL,
    lot_id uuid,
    quantity numeric(12,3) NOT NULL,
    unit_cost numeric(14,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    warehouse_id uuid NOT NULL,
    location_id uuid,
    po_line_id uuid
);


ALTER TABLE inventory.purchase_receipt_lines OWNER TO postgres;

--
-- Name: purchase_receipts; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.purchase_receipts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    receipt_no text NOT NULL,
    supplier_id uuid,
    po_id uuid,
    received_date date DEFAULT CURRENT_DATE NOT NULL,
    status inventory.purchase_receipt_status DEFAULT 'draft'::inventory.purchase_receipt_status NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.purchase_receipts OWNER TO postgres;

--
-- Name: requisition_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.requisition_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requisition_id uuid NOT NULL,
    item_id uuid NOT NULL,
    warehouse_id uuid NOT NULL,
    lot_id uuid,
    quantity_requested numeric(12,3) NOT NULL,
    quantity_issued numeric(12,3) DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    quantity_returned numeric(12,3) DEFAULT 0 NOT NULL,
    location_id uuid,
    issued_by uuid,
    returned_by uuid,
    CONSTRAINT chk_requisition_lines_issued_not_exceed CHECK ((quantity_issued <= quantity_requested)),
    CONSTRAINT chk_requisition_lines_returned_not_exceed CHECK ((quantity_returned <= quantity_issued))
);


ALTER TABLE inventory.requisition_lines OWNER TO postgres;

--
-- Name: requisitions; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.requisitions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requisition_no text NOT NULL,
    requested_by uuid NOT NULL,
    project_id uuid,
    purpose text,
    status inventory.requisition_status DEFAULT 'draft'::inventory.requisition_status NOT NULL,
    approved_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.requisitions OWNER TO postgres;

--
-- Name: stock_adjustment_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_adjustment_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    adjustment_id uuid NOT NULL,
    item_id uuid NOT NULL,
    lot_id uuid,
    item_unit_id uuid,
    quantity_before numeric(12,3) NOT NULL,
    quantity_after numeric(12,3) NOT NULL,
    difference numeric(12,3) GENERATED ALWAYS AS ((quantity_after - quantity_before)) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    warehouse_id uuid NOT NULL,
    location_id uuid
);


ALTER TABLE inventory.stock_adjustment_lines OWNER TO postgres;

--
-- Name: stock_adjustments; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_adjustments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    adjustment_no text NOT NULL,
    reason text NOT NULL,
    adjusted_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    status inventory.stock_adjustment_status DEFAULT 'draft'::inventory.stock_adjustment_status NOT NULL,
    approved_by uuid,
    approved_at timestamp with time zone,
    CONSTRAINT chk_stock_adjustments_approved_has_approver CHECK (((status <> 'approved'::inventory.stock_adjustment_status) OR (approved_by IS NOT NULL)))
);


ALTER TABLE inventory.stock_adjustments OWNER TO postgres;

--
-- Name: stock_balances; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_balances (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_id uuid NOT NULL,
    warehouse_id uuid NOT NULL,
    lot_id uuid,
    quantity_on_hand numeric(12,3) DEFAULT 0 NOT NULL,
    quantity_reserved numeric(12,3) DEFAULT 0 NOT NULL,
    last_updated timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_stock_balances_on_hand_nonnegative CHECK ((quantity_on_hand >= (0)::numeric)),
    CONSTRAINT chk_stock_balances_reserved_nonnegative CHECK ((quantity_reserved >= (0)::numeric)),
    CONSTRAINT chk_stock_balances_reserved_le_on_hand CHECK ((quantity_reserved <= quantity_on_hand))
);


ALTER TABLE inventory.stock_balances OWNER TO postgres;

--
-- Name: stock_count_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_count_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    count_id uuid NOT NULL,
    item_id uuid NOT NULL,
    lot_id uuid,
    location_id uuid NOT NULL,
    quantity_system numeric(12,3) DEFAULT 0 NOT NULL,
    quantity_counted numeric(12,3),
    variance numeric(12,3) GENERATED ALWAYS AS ((quantity_counted - quantity_system)) STORED,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_stock_count_lines_counted_nonnegative CHECK (((quantity_counted IS NULL) OR (quantity_counted >= (0)::numeric)))
);


ALTER TABLE inventory.stock_count_lines OWNER TO postgres;

--
-- Name: stock_counts; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_counts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    count_no text NOT NULL,
    warehouse_id uuid NOT NULL,
    location_id uuid,
    status inventory.stock_count_status DEFAULT 'draft'::inventory.stock_count_status NOT NULL,
    notes text,
    created_by uuid NOT NULL,
    started_at timestamp with time zone,
    submitted_at timestamp with time zone,
    approved_by uuid,
    approved_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_stock_counts_approved_has_approver CHECK (((status <> 'approved'::inventory.stock_count_status) OR (approved_by IS NOT NULL)))
);


ALTER TABLE inventory.stock_counts OWNER TO postgres;

--
-- Name: stock_disposal_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_disposal_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    disposal_id uuid NOT NULL,
    item_id uuid NOT NULL,
    lot_id uuid,
    warehouse_id uuid NOT NULL,
    location_id uuid,
    quantity numeric(12,3) NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_stock_disposal_lines_quantity_positive CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.stock_disposal_lines OWNER TO postgres;

--
-- Name: stock_disposals; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_disposals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    disposal_no text NOT NULL,
    reason text NOT NULL,
    status inventory.stock_disposal_status DEFAULT 'draft'::inventory.stock_disposal_status NOT NULL,
    notes text,
    created_by uuid NOT NULL,
    approved_by uuid,
    approved_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_stock_disposals_approved_has_approver CHECK (((status <> 'approved'::inventory.stock_disposal_status) OR (approved_by IS NOT NULL)))
);


ALTER TABLE inventory.stock_disposals OWNER TO postgres;

--
-- Name: stock_ledger; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_ledger (
    id uuid DEFAULT gen_random_uuid() CONSTRAINT stock_movements_id_not_null NOT NULL,
    item_id uuid CONSTRAINT stock_movements_item_id_not_null NOT NULL,
    warehouse_id uuid NOT NULL,
    movement_type inventory.movement_type CONSTRAINT stock_movements_movement_type_not_null NOT NULL,
    quantity numeric(12,3) CONSTRAINT stock_movements_quantity_not_null NOT NULL,
    unit_cost_at_movement numeric(14,2) CONSTRAINT stock_movements_unit_cost_at_movement_not_null NOT NULL,
    reference_type inventory.movement_reference_type DEFAULT 'manual'::inventory.movement_reference_type CONSTRAINT stock_movements_reference_type_not_null NOT NULL,
    reference_id uuid,
    performed_by uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now() CONSTRAINT stock_movements_created_at_not_null NOT NULL,
    work_order_id uuid,
    location_id uuid NOT NULL,
    lot_id uuid,
    item_unit_id uuid,
    CONSTRAINT chk_stock_ledger_quantity_nonzero CHECK ((quantity <> (0)::numeric))
);


ALTER TABLE inventory.stock_ledger OWNER TO postgres;

--
-- Name: stock_location_balances; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_location_balances (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_id uuid NOT NULL,
    warehouse_id uuid NOT NULL,
    location_id uuid NOT NULL,
    lot_id uuid,
    quantity_on_hand numeric(12,3) DEFAULT 0 NOT NULL,
    last_updated timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_stock_location_balances_on_hand_nonnegative CHECK ((quantity_on_hand >= (0)::numeric))
);


ALTER TABLE inventory.stock_location_balances OWNER TO postgres;

--
-- Name: stock_reservations; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_reservations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    item_id uuid NOT NULL,
    warehouse_id uuid NOT NULL,
    lot_id uuid,
    quantity numeric(12,3) NOT NULL,
    reference_type inventory.reservation_reference_type NOT NULL,
    reference_id uuid NOT NULL,
    status inventory.stock_reservation_status DEFAULT 'active'::inventory.stock_reservation_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.stock_reservations OWNER TO postgres;

--
-- Name: stock_transfer_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_transfer_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    transfer_id uuid NOT NULL,
    item_id uuid NOT NULL,
    lot_id uuid,
    quantity numeric(12,3) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    from_location_id uuid,
    to_location_id uuid
);


ALTER TABLE inventory.stock_transfer_lines OWNER TO postgres;

--
-- Name: stock_transfers; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_transfers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    transfer_no text NOT NULL,
    from_warehouse_id uuid NOT NULL,
    to_warehouse_id uuid NOT NULL,
    status inventory.stock_transfer_status DEFAULT 'draft'::inventory.stock_transfer_status NOT NULL,
    transferred_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_stock_transfers_different_warehouse CHECK ((from_warehouse_id <> to_warehouse_id))
);


ALTER TABLE inventory.stock_transfers OWNER TO postgres;

--
-- Name: supplier_return_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.supplier_return_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    supplier_return_id uuid NOT NULL,
    item_id uuid NOT NULL,
    lot_id uuid,
    warehouse_id uuid NOT NULL,
    location_id uuid,
    quantity numeric(12,3) NOT NULL,
    receipt_line_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_supplier_return_lines_quantity_positive CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.supplier_return_lines OWNER TO postgres;

--
-- Name: supplier_returns; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.supplier_returns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    return_no text NOT NULL,
    supplier_id uuid NOT NULL,
    purchase_receipt_id uuid,
    status inventory.supplier_return_status DEFAULT 'draft'::inventory.supplier_return_status NOT NULL,
    reason text NOT NULL,
    notes text,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.supplier_returns OWNER TO postgres;

--
-- Name: units; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.units (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    abbreviation text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.units OWNER TO postgres;

--
-- Name: warehouse_locations; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.warehouse_locations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    warehouse_id uuid NOT NULL,
    code text NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    is_default boolean DEFAULT false NOT NULL
);


ALTER TABLE inventory.warehouse_locations OWNER TO postgres;

--
-- Name: warehouses; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.warehouses (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    address text,
    city text,
    manager_id uuid,
    phone text,
    is_default boolean DEFAULT false NOT NULL,
    status inventory.warehouse_status DEFAULT 'active'::inventory.warehouse_status NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE inventory.warehouses OWNER TO postgres;

--
-- Name: contracts; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.contracts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contract_number text NOT NULL,
    title text NOT NULL,
    contract_type text NOT NULL,
    status operations.contract_status DEFAULT 'draft'::operations.contract_status NOT NULL,
    counterparty_name text,
    client_id uuid,
    project_id uuid,
    start_date date NOT NULL,
    end_date date,
    value numeric(14,2),
    currency character(3),
    billing_cycle text,
    terms text,
    signatories text[],
    tags text[],
    document_url text,
    renewal_reminder_days integer,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_contracts_end_after_start CHECK (((end_date IS NULL) OR (end_date >= start_date)))
);


ALTER TABLE operations.contracts OWNER TO postgres;

--
-- Name: job_part_stock_reservations; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.job_part_stock_reservations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_part_id uuid NOT NULL,
    stock_reservation_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE operations.job_part_stock_reservations OWNER TO postgres;

--
-- Name: job_part_usages; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.job_part_usages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_part_id uuid NOT NULL,
    user_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    notes text,
    occurred_at timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_job_part_usages_quantity_positive CHECK ((quantity > (0)::numeric))
);


ALTER TABLE operations.job_part_usages OWNER TO postgres;

--
-- Name: job_parts; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.job_parts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    work_order_id uuid,
    technician_report_id uuid,
    item_id uuid,
    part_name text NOT NULL,
    part_no text,
    unit text NOT NULL,
    source operations.job_part_source NOT NULL,
    status operations.job_part_status DEFAULT 'requested'::operations.job_part_status NOT NULL,
    quantity_planned numeric(12,3),
    quantity_requested numeric(12,3) NOT NULL,
    quantity_issued numeric(12,3) DEFAULT 0 NOT NULL,
    quantity_used numeric(12,3) DEFAULT 0 NOT NULL,
    quantity_returned numeric(12,3) DEFAULT 0 NOT NULL,
    unit_cost numeric(14,2) NOT NULL,
    unit_sell_price numeric(14,2) NOT NULL,
    total_cost numeric(14,2) GENERATED ALWAYS AS ((quantity_used * unit_cost)) STORED,
    total_customer_price numeric(14,2) GENERATED ALWAYS AS ((quantity_used * unit_sell_price)) STORED,
    requested_by uuid,
    issued_by uuid,
    requested_at timestamp with time zone,
    issued_at timestamp with time zone,
    used_at timestamp with time zone,
    returned_at timestamp with time zone,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    warehouse_id uuid,
    location_id uuid,
    lot_id uuid,
    item_unit_id uuid,
    work_session_id uuid,
    CONSTRAINT chk_job_parts_lot_or_unit CHECK ((((lot_id IS NOT NULL) AND (item_unit_id IS NULL)) OR ((lot_id IS NULL) AND (item_unit_id IS NOT NULL)) OR ((lot_id IS NULL) AND (item_unit_id IS NULL)))),
    CONSTRAINT chk_job_parts_issued_status_has_qty CHECK (((status <> 'issued'::operations.job_part_status) OR (quantity_issued > (0)::numeric))),
    CONSTRAINT chk_job_parts_issued_within_requested CHECK ((quantity_issued <= quantity_requested)),
    CONSTRAINT chk_job_parts_job_reference CHECK (((work_order_id IS NOT NULL) OR (technician_report_id IS NOT NULL))),
    CONSTRAINT chk_job_parts_planned_source CHECK (((quantity_planned IS NULL) OR (source = 'planned'::operations.job_part_source))),
    CONSTRAINT chk_job_parts_quantity_issued_nonnegative CHECK ((quantity_issued >= (0)::numeric)),
    CONSTRAINT chk_job_parts_quantity_planned_nonnegative CHECK (((quantity_planned IS NULL) OR (quantity_planned >= (0)::numeric))),
    CONSTRAINT chk_job_parts_quantity_requested_nonnegative CHECK ((quantity_requested >= (0)::numeric)),
    CONSTRAINT chk_job_parts_quantity_returned_nonnegative CHECK ((quantity_returned >= (0)::numeric)),
    CONSTRAINT chk_job_parts_quantity_used_nonnegative CHECK ((quantity_used >= (0)::numeric)),
    CONSTRAINT chk_job_parts_returned_status_has_qty CHECK (((status <> 'returned'::operations.job_part_status) OR (quantity_returned > (0)::numeric))),
    CONSTRAINT chk_job_parts_used_returned_within_issued CHECK (((quantity_used + quantity_returned) <= quantity_issued)),
    CONSTRAINT chk_job_parts_used_status_has_qty CHECK (((status <> 'used'::operations.job_part_status) OR (quantity_used > (0)::numeric)))
);


ALTER TABLE operations.job_parts OWNER TO postgres;

--
-- Name: maintenance_schedules; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.maintenance_schedules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    description text,
    asset_id uuid,
    type operations.maintenance_type NOT NULL,
    frequency operations.maintenance_frequency NOT NULL,
    scheduled_date date NOT NULL,
    next_due_date date,
    status operations.maintenance_status DEFAULT 'scheduled'::operations.maintenance_status NOT NULL,
    priority operations.priority_critical DEFAULT 'medium'::operations.priority_critical NOT NULL,
    assigned_to uuid,
    estimated_cost numeric(14,2),
    actual_cost numeric(14,2),
    estimated_duration numeric(6,2),
    notes text,
    completed_date date,
    completion_notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_maintenance_completed_after_scheduled CHECK (((completed_date IS NULL) OR (scheduled_date IS NULL) OR (completed_date >= scheduled_date)))
);


ALTER TABLE operations.maintenance_schedules OWNER TO postgres;

--
-- Name: qc_checklist_items; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.qc_checklist_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    qc_inspection_id uuid NOT NULL,
    category text NOT NULL,
    description text NOT NULL,
    result operations.qc_result,
    notes text,
    required boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE operations.qc_checklist_items OWNER TO postgres;

--
-- Name: qc_inspections; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.qc_inspections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    inspection_number text NOT NULL,
    title text NOT NULL,
    type operations.qc_type NOT NULL,
    status operations.qc_status DEFAULT 'scheduled'::operations.qc_status NOT NULL,
    priority operations.priority_critical DEFAULT 'medium'::operations.priority_critical NOT NULL,
    scheduled_date date NOT NULL,
    completed_date date,
    inspector uuid NOT NULL,
    project_id uuid,
    work_order_id uuid,
    asset_id uuid,
    overall_score numeric(5,2),
    findings text,
    corrective_actions text,
    follow_up_date date,
    attachments jsonb DEFAULT '[]'::jsonb NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_qc_completed_after_scheduled CHECK (((completed_date IS NULL) OR (scheduled_date IS NULL) OR (completed_date >= scheduled_date)))
);


ALTER TABLE operations.qc_inspections OWNER TO postgres;

--
-- Name: safety_corrective_actions; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.safety_corrective_actions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    safety_incident_id uuid NOT NULL,
    action text NOT NULL,
    assigned_to uuid NOT NULL,
    due_date date NOT NULL,
    completed boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE operations.safety_corrective_actions OWNER TO postgres;

--
-- Name: safety_incidents; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.safety_incidents (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    incident_number text NOT NULL,
    title text NOT NULL,
    type operations.safety_incident_type NOT NULL,
    severity operations.priority_critical NOT NULL,
    status operations.safety_status DEFAULT 'reported'::operations.safety_status NOT NULL,
    incident_date date NOT NULL,
    incident_time time without time zone,
    location text NOT NULL,
    reported_by uuid NOT NULL,
    involved_persons text,
    witnesses text,
    description text NOT NULL,
    immediate_actions text,
    root_cause text,
    injury_details text,
    medical_attention boolean,
    lost_work_days integer,
    estimated_cost numeric(14,2),
    project_id uuid,
    closed_date date,
    closed_by uuid,
    attachments jsonb DEFAULT '[]'::jsonb NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE operations.safety_incidents OWNER TO postgres;

--
-- Name: scheduled_jobs; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.scheduled_jobs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_number text NOT NULL,
    title text NOT NULL,
    description text,
    job_type text NOT NULL,
    priority operations.priority_level DEFAULT 'medium'::operations.priority_level NOT NULL,
    status operations.scheduled_job_status DEFAULT 'scheduled'::operations.scheduled_job_status NOT NULL,
    scheduled_date date NOT NULL,
    scheduled_start_time timestamp with time zone,
    scheduled_end_time timestamp with time zone,
    actual_start_time timestamp with time zone,
    actual_end_time timestamp with time zone,
    completion_notes text,
    location text,
    client_id uuid,
    client_name text,
    project_id uuid,
    required_skills text[],
    required_equipment text[],
    recurring_pattern text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_scheduled_jobs_actual_end_after_start CHECK (((actual_end_time IS NULL) OR (actual_start_time IS NULL) OR (actual_end_time >= actual_start_time)))
);


ALTER TABLE operations.scheduled_jobs OWNER TO postgres;

--
-- Name: technician_reports; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.technician_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    report_number text NOT NULL,
    date timestamp with time zone NOT NULL,
    technician_id uuid,
    project_id uuid,
    work_order_id uuid,
    scheduled_job_id uuid,
    invoice_id uuid,
    external_invoice_reference text,
    work_description text NOT NULL,
    work_type operations.work_type,
    location text,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone NOT NULL,
    hours_worked numeric(6,2),
    overtime_hours numeric(6,2),
    total_parts_cost numeric(14,2) DEFAULT 0 NOT NULL,
    labor_rate numeric(14,2),
    labor_cost numeric(14,2) GENERATED ALWAYS AS ((COALESCE(hours_worked, (0)::numeric) * COALESCE(labor_rate, (0)::numeric))) STORED,
    total_cost numeric(14,2) GENERATED ALWAYS AS ((COALESCE(total_parts_cost, (0)::numeric) + (COALESCE(hours_worked, (0)::numeric) * COALESCE(labor_rate, (0)::numeric)))) STORED,
    total_customer_parts_price numeric(14,2) DEFAULT 0 NOT NULL,
    photos jsonb DEFAULT '[]'::jsonb NOT NULL,
    findings text,
    recommendations text,
    customer_signature text,
    customer_name text,
    status operations.technician_report_status DEFAULT 'draft'::operations.technician_report_status NOT NULL,
    notes text,
    journal_entry_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    work_session_id uuid,
    auto_generated boolean DEFAULT false NOT NULL,
    report_kind operations.report_kind NOT NULL
);


ALTER TABLE operations.technician_reports OWNER TO postgres;

--
-- Name: work_orders; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.work_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    number text NOT NULL,
    title text NOT NULL,
    description text,
    type operations.work_order_type NOT NULL,
    priority operations.priority_level DEFAULT 'medium'::operations.priority_level NOT NULL,
    status operations.work_order_status DEFAULT 'open'::operations.work_order_status NOT NULL,
    asset_id uuid,
    project_id uuid NOT NULL,
    assigned_to uuid,
    requested_by uuid,
    schedule_start date NOT NULL,
    completed_date date,
    estimated_hours numeric(6,2),
    actual_hours numeric(6,2),
    estimated_cost numeric(14,2),
    actual_cost numeric(14,2),
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    schedule_end date NOT NULL,
    billable boolean DEFAULT false NOT NULL,
    job_system operations.job_system,
    work_nature operations.work_nature,
    CONSTRAINT chk_work_orders_completed_after_schedule_start CHECK (((completed_date IS NULL) OR (completed_date >= schedule_start))),
    CONSTRAINT chk_work_orders_schedule_end_after_start CHECK ((schedule_end >= schedule_start))
);


ALTER TABLE operations.work_orders OWNER TO postgres;

--
-- Name: kpi_goals; Type: TABLE; Schema: performance; Owner: postgres
--

CREATE TABLE performance.kpi_goals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    description text,
    category text NOT NULL,
    metric_type text NOT NULL,
    unit text,
    target_value numeric(14,2) NOT NULL,
    current_value numeric(14,2) DEFAULT 0 NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    frequency text NOT NULL,
    assigned_to uuid,
    project_id uuid,
    status performance.kpi_status DEFAULT 'active'::performance.kpi_status NOT NULL,
    milestones jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_kpi_goals_end_after_start CHECK ((end_date >= start_date))
);


ALTER TABLE performance.kpi_goals OWNER TO postgres;

--
-- Name: client_access_tokens; Type: TABLE; Schema: portal; Owner: postgres
--

CREATE TABLE portal.client_access_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    client_id uuid,
    token text NOT NULL,
    label text,
    is_active boolean DEFAULT true NOT NULL,
    expires_at timestamp with time zone,
    view_count integer DEFAULT 0 NOT NULL,
    last_viewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE portal.client_access_tokens OWNER TO postgres;

--
-- Name: client_feedback; Type: TABLE; Schema: portal; Owner: postgres
--

CREATE TABLE portal.client_feedback (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    access_token_id uuid NOT NULL,
    client_id uuid,
    message text NOT NULL,
    rating smallint,
    sender_name text,
    sender_email text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE portal.client_feedback OWNER TO postgres;

--
-- Name: purchase_order_lines; Type: TABLE; Schema: procurement; Owner: postgres
--

CREATE TABLE procurement.purchase_order_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    purchase_order_id uuid NOT NULL,
    item_id uuid,
    description text NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit_price numeric(14,2) NOT NULL,
    total numeric(14,2) GENERATED ALWAYS AS ((quantity * unit_price)) STORED,
    quantity_received numeric(12,3) DEFAULT 0 NOT NULL,
    CONSTRAINT chk_po_lines_received_nonnegative CHECK ((quantity_received >= (0)::numeric)),
    CONSTRAINT chk_po_lines_received_not_over CHECK ((quantity_received <= quantity))
);


ALTER TABLE procurement.purchase_order_lines OWNER TO postgres;

--
-- Name: purchase_orders; Type: TABLE; Schema: procurement; Owner: postgres
--

CREATE TABLE procurement.purchase_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    number text NOT NULL,
    supplier_id uuid,
    status procurement.po_status DEFAULT 'draft'::procurement.po_status NOT NULL,
    order_date date NOT NULL,
    expected_date date,
    received_date date,
    currency character(3) DEFAULT 'USD'::bpchar NOT NULL,
    subtotal numeric(14,2) DEFAULT 0 NOT NULL,
    tax_rate numeric(5,2),
    tax_amount numeric(14,2) GENERATED ALWAYS AS (round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2)) STORED,
    total numeric(14,2) GENERATED ALWAYS AS ((subtotal + round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2))) STORED,
    project_id uuid,
    awarded_from_quote_request_id uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE procurement.purchase_orders OWNER TO postgres;

--
-- Name: quote_request_lines; Type: TABLE; Schema: procurement; Owner: postgres
--

CREATE TABLE procurement.quote_request_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    quote_request_id uuid NOT NULL,
    item_id uuid,
    description text NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit text NOT NULL,
    target_price numeric(14,2)
);


ALTER TABLE procurement.quote_request_lines OWNER TO postgres;

--
-- Name: quote_requests; Type: TABLE; Schema: procurement; Owner: postgres
--

CREATE TABLE procurement.quote_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    request_number text NOT NULL,
    title text NOT NULL,
    description text,
    deadline date NOT NULL,
    status procurement.rfq_status DEFAULT 'draft'::procurement.rfq_status NOT NULL,
    currency character(3) DEFAULT 'USD'::bpchar NOT NULL,
    project_id uuid,
    awarded_supplier_id uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE procurement.quote_requests OWNER TO postgres;

--
-- Name: supplier_quote_lines; Type: TABLE; Schema: procurement; Owner: postgres
--

CREATE TABLE procurement.supplier_quote_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    supplier_quote_id uuid NOT NULL,
    quote_request_line_id uuid,
    description text NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit text NOT NULL,
    unit_price numeric(14,2) NOT NULL,
    total numeric(14,2) GENERATED ALWAYS AS ((quantity * unit_price)) STORED,
    notes text
);


ALTER TABLE procurement.supplier_quote_lines OWNER TO postgres;

--
-- Name: supplier_quotes; Type: TABLE; Schema: procurement; Owner: postgres
--

CREATE TABLE procurement.supplier_quotes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    quote_request_id uuid NOT NULL,
    supplier_id uuid NOT NULL,
    status procurement.supplier_quote_status DEFAULT 'pending'::procurement.supplier_quote_status NOT NULL,
    submitted_at timestamp with time zone,
    valid_until date,
    subtotal numeric(14,2) DEFAULT 0 NOT NULL,
    tax_rate numeric(5,2),
    tax_amount numeric(14,2) GENERATED ALWAYS AS (round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2)) STORED,
    total numeric(14,2) GENERATED ALWAYS AS ((subtotal + round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2))) STORED,
    delivery_days integer,
    payment_terms text,
    rating numeric(2,1),
    review_notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE procurement.supplier_quotes OWNER TO postgres;

--
-- Name: suppliers; Type: TABLE; Schema: procurement; Owner: postgres
--

CREATE TABLE procurement.suppliers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    contact_name text,
    email text,
    phone text,
    website text,
    address text,
    city text,
    country text,
    category text,
    status procurement.supplier_status DEFAULT 'active'::procurement.supplier_status NOT NULL,
    tax_id text,
    payment_terms text,
    rating numeric(2,1),
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    abbreviation text
);


ALTER TABLE procurement.suppliers OWNER TO postgres;

--
-- Name: projects; Type: TABLE; Schema: projects; Owner: postgres
--

CREATE TABLE projects.projects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    status projects.project_status DEFAULT 'planning'::projects.project_status NOT NULL,
    priority projects.priority_level DEFAULT 'medium'::projects.priority_level NOT NULL,
    color text NOT NULL,
    start_date date,
    due_date date,
    budget numeric(14,2),
    client_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_projects_due_after_start CHECK (((due_date IS NULL) OR (start_date IS NULL) OR (due_date >= start_date)))
);


ALTER TABLE projects.projects OWNER TO postgres;

--
-- Name: tasks; Type: TABLE; Schema: projects; Owner: postgres
--

CREATE TABLE projects.tasks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    project_id uuid NOT NULL,
    title text NOT NULL,
    description text,
    status projects.task_status DEFAULT 'todo'::projects.task_status NOT NULL,
    priority projects.priority_level DEFAULT 'medium'::projects.priority_level NOT NULL,
    due_date date,
    assignee uuid,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE projects.tasks OWNER TO postgres;

--
-- Name: time_entries; Type: TABLE; Schema: projects; Owner: postgres
--

CREATE TABLE projects.time_entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    description text NOT NULL,
    project_id uuid,
    task_id uuid,
    category text NOT NULL,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone,
    duration_seconds integer GENERATED ALWAYS AS ((EXTRACT(epoch FROM (end_time - start_time)))::integer) STORED,
    billable boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_time_entries_end_after_start CHECK (((end_time IS NULL) OR (end_time > start_time)))
);


ALTER TABLE projects.time_entries OWNER TO postgres;

--
-- Name: schema_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.schema_migrations (
    id integer NOT NULL,
    "timestamp" bigint NOT NULL,
    name character varying NOT NULL
);


ALTER TABLE public.schema_migrations OWNER TO postgres;

--
-- Name: schema_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.schema_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.schema_migrations_id_seq OWNER TO postgres;

--
-- Name: schema_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.schema_migrations_id_seq OWNED BY public.schema_migrations.id;


--
-- Name: invoice_lines; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.invoice_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    invoice_id uuid NOT NULL,
    item_id uuid,
    description text NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit_price numeric(14,2) NOT NULL,
    total numeric(14,2) GENERATED ALWAYS AS ((quantity * unit_price)) STORED,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE sales.invoice_lines OWNER TO postgres;

--
-- Name: invoices; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.invoices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    number text NOT NULL,
    status sales.invoice_status DEFAULT 'draft'::sales.invoice_status NOT NULL,
    client_id uuid,
    client_name text NOT NULL,
    client_email text,
    client_address text,
    issue_date date NOT NULL,
    due_date date,
    subtotal numeric(14,2) DEFAULT 0 NOT NULL,
    discount_type sales.discount_type,
    discount_value numeric(14,2),
    tax_rate numeric(5,2),
    discount_amount numeric(14,2) GENERATED ALWAYS AS (
CASE
    WHEN (discount_type = 'percent'::sales.discount_type) THEN round(((subtotal * COALESCE(discount_value, (0)::numeric)) / (100)::numeric), 2)
    ELSE COALESCE(discount_value, (0)::numeric)
END) STORED,
    tax_amount numeric(14,2) GENERATED ALWAYS AS (round((((subtotal -
CASE
    WHEN (discount_type = 'percent'::sales.discount_type) THEN round(((subtotal * COALESCE(discount_value, (0)::numeric)) / (100)::numeric), 2)
    ELSE COALESCE(discount_value, (0)::numeric)
END) * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2)) STORED,
    total numeric(14,2) GENERATED ALWAYS AS (((subtotal -
CASE
    WHEN (discount_type = 'percent'::sales.discount_type) THEN round(((subtotal * COALESCE(discount_value, (0)::numeric)) / (100)::numeric), 2)
    ELSE COALESCE(discount_value, (0)::numeric)
END) + round((((subtotal -
CASE
    WHEN (discount_type = 'percent'::sales.discount_type) THEN round(((subtotal * COALESCE(discount_value, (0)::numeric)) / (100)::numeric), 2)
    ELSE COALESCE(discount_value, (0)::numeric)
END) * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2))) STORED,
    currency character(3) DEFAULT 'USD'::bpchar NOT NULL,
    project_id uuid,
    recurring_template_id uuid,
    scheduled_job_id uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE sales.invoices OWNER TO postgres;

--
-- Name: payments; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    invoice_id uuid NOT NULL,
    amount numeric(14,2) NOT NULL,
    payment_date date NOT NULL,
    method text,
    reference text,
    notes text,
    reverses_payment_id uuid,
    journal_entry_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_sales_payments_amount_nonzero CHECK ((amount <> (0)::numeric)),
    CONSTRAINT chk_sales_payments_no_self_reverse CHECK ((reverses_payment_id IS DISTINCT FROM id))
);


ALTER TABLE sales.payments OWNER TO postgres;

--
-- Name: quotation_external_groups; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.quotation_external_groups (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    quotation_id uuid NOT NULL,
    source_type sales.external_source_type DEFAULT 'import'::sales.external_source_type NOT NULL,
    source_name text NOT NULL,
    country text DEFAULT ''::text NOT NULL,
    currency character(3) DEFAULT 'THB'::bpchar NOT NULL,
    exchange_rate numeric(18,8) DEFAULT 1 NOT NULL,
    shipping_cost numeric(14,2) DEFAULT 0 NOT NULL,
    import_tax numeric(14,2) DEFAULT 0 NOT NULL,
    estimated_delivery text DEFAULT ''::text NOT NULL,
    warranty text DEFAULT ''::text NOT NULL,
    installation_included boolean DEFAULT false NOT NULL,
    contains_stock_items boolean DEFAULT false NOT NULL,
    purchase_order_id uuid,
    po_number_snapshot text,
    shipment_ref text,
    sort_order integer DEFAULT 0 NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    exchange_rate_date date,
    brand text,
    group_title text,
    delivery_not_mentioned boolean DEFAULT false NOT NULL,
    shipping_cost_fc numeric(14,8),
    import_tax_percent numeric(5,2),
    transfer_fee numeric(14,2),
    actual_exchange_rate numeric(18,8),
    buffer_percent numeric(18,8),
    CONSTRAINT chk_qeg_exchange_rate_positive CHECK ((exchange_rate > (0)::numeric)),
    CONSTRAINT chk_qeg_import_tax_nonneg CHECK ((import_tax >= (0)::numeric)),
    CONSTRAINT chk_qeg_shipping_nonneg CHECK ((shipping_cost >= (0)::numeric)),
    CONSTRAINT quotation_external_groups_import_tax_percent_check CHECK (((import_tax_percent IS NULL) OR ((import_tax_percent >= (0)::numeric) AND (import_tax_percent <= (100)::numeric)))),
    CONSTRAINT quotation_external_groups_shipping_cost_fc_check CHECK (((shipping_cost_fc IS NULL) OR (shipping_cost_fc >= (0)::numeric))),
    CONSTRAINT quotation_external_groups_transfer_fee_check CHECK (((transfer_fee IS NULL) OR (transfer_fee >= (0)::numeric)))
);


ALTER TABLE sales.quotation_external_groups OWNER TO postgres;

--
-- Name: TABLE quotation_external_groups; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON TABLE sales.quotation_external_groups IS 'One external source box on a quotation: supplier/shipment/PO batch. Parts and shipping lines reference this row.';


--
-- Name: COLUMN quotation_external_groups.shipping_cost; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_groups.shipping_cost IS 'Shipping cost before VAT (THB). Customer vs stock split is derived in app when contains_stock_items.';


--
-- Name: COLUMN quotation_external_groups.import_tax; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_groups.import_tax IS 'Import duty/tax input (THB).';


--
-- Name: COLUMN quotation_external_groups.purchase_order_id; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_groups.purchase_order_id IS 'Optional link to procurement.purchase_orders when this box maps to a PO.';


--
-- Name: COLUMN quotation_external_groups.shipment_ref; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_groups.shipment_ref IS 'Parcel / tracking / box reference for this group.';


--
-- Name: quotation_external_parts; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.quotation_external_parts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    group_id uuid NOT NULL,
    part_name text NOT NULL,
    qty numeric(12,3) NOT NULL,
    unit text DEFAULT ''::text NOT NULL,
    unit_cost numeric(14,2) DEFAULT 0 NOT NULL,
    unit_cost_thb numeric(14,2) DEFAULT 0 NOT NULL,
    markup_percent numeric(8,2) DEFAULT 54 NOT NULL,
    unit_price numeric(14,2) DEFAULT 0 NOT NULL,
    unit_weight numeric(12,3) DEFAULT 0 NOT NULL,
    has_stock_portion boolean DEFAULT false NOT NULL,
    stock_qty numeric(12,3) DEFAULT 0 NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    price_before_vat numeric(14,2),
    vat_rate numeric(5,2),
    vat_amount numeric(14,2),
    import_tax_percent numeric(6,2),
    import_tax_amount numeric(14,2),
    transfer_fee numeric(14,2) DEFAULT 0 NOT NULL,
    vat_percent numeric(5,2) DEFAULT 7 NOT NULL,
    CONSTRAINT chk_qep_markup_nonneg CHECK ((markup_percent >= (0)::numeric)),
    CONSTRAINT chk_qep_qty_positive CHECK ((qty > (0)::numeric)),
    CONSTRAINT chk_qep_stock_qty_le_qty CHECK (((NOT has_stock_portion) OR (stock_qty <= qty))),
    CONSTRAINT chk_qep_stock_qty_nonneg CHECK ((stock_qty >= (0)::numeric)),
    CONSTRAINT chk_qep_unit_cost_nonneg CHECK ((unit_cost >= (0)::numeric)),
    CONSTRAINT chk_qep_unit_cost_thb_nonneg CHECK ((unit_cost_thb >= (0)::numeric)),
    CONSTRAINT chk_qep_unit_price_nonneg CHECK ((unit_price >= (0)::numeric)),
    CONSTRAINT chk_qep_weight_nonneg CHECK ((unit_weight >= (0)::numeric))
);


ALTER TABLE sales.quotation_external_parts OWNER TO postgres;

--
-- Name: TABLE quotation_external_parts; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON TABLE sales.quotation_external_parts IS 'Parts inside an external group. Quotation qty = qty - stock_qty when has_stock_portion.';


--
-- Name: COLUMN quotation_external_parts.unit_cost; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_parts.unit_cost IS 'Unit cost in group currency (product only, no shipping).';


--
-- Name: COLUMN quotation_external_parts.unit_cost_thb; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_parts.unit_cost_thb IS 'Unit cost converted to THB — markup base.';


--
-- Name: COLUMN quotation_external_parts.unit_price; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_parts.unit_price IS 'Customer unit sell price after markup + VAT.';


--
-- Name: COLUMN quotation_external_parts.stock_qty; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_external_parts.stock_qty IS 'Qty kept for inventory (excluded from customer quotation lines).';


--
-- Name: quotation_lines; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.quotation_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    quotation_id uuid NOT NULL,
    item_id uuid,
    description text NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit_price numeric(14,2) NOT NULL,
    total numeric(14,2) GENERATED ALWAYS AS ((quantity * unit_price)) STORED,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    line_type sales.quotation_line_type DEFAULT 'stock'::sales.quotation_line_type NOT NULL,
    unit text,
    brand text,
    part_no text,
    unit_cost numeric(14,2),
    unit_cost_foreign numeric(14,2),
    currency character(3),
    exchange_rate numeric(18,8),
    markup_percent numeric(8,2),
    external_group_id uuid,
    external_part_id uuid,
    ctl_key text,
    line_notes text,
    price_includes_vat boolean DEFAULT true NOT NULL
);


ALTER TABLE sales.quotation_lines OWNER TO postgres;

--
-- Name: COLUMN quotation_lines.unit_price; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_lines.unit_price IS 'Selling price per unit AFTER markup and VAT (customer-facing).';


--
-- Name: COLUMN quotation_lines.line_type; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_lines.line_type IS 'stock | external | shipping | import_tax | ctl | other';


--
-- Name: COLUMN quotation_lines.unit_cost; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_lines.unit_cost IS 'Product unit cost in THB at quote time (excludes shipping/import). Base for markup.';


--
-- Name: COLUMN quotation_lines.unit_cost_foreign; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_lines.unit_cost_foreign IS 'Product unit cost in source currency before exchange (external lines).';


--
-- Name: COLUMN quotation_lines.markup_percent; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotation_lines.markup_percent IS 'Markup applied to unit_cost before VAT. Selling unit_price is after markup+VAT.';


--
-- Name: quotations; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.quotations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    number text NOT NULL,
    client_id uuid,
    issue_date date NOT NULL,
    valid_until date,
    status sales.quotation_status DEFAULT 'draft'::sales.quotation_status NOT NULL,
    subtotal numeric(14,2) DEFAULT 0 NOT NULL,
    discount_type sales.discount_type,
    discount_value numeric(14,2),
    tax_rate numeric(5,2),
    discount_amount numeric(14,2),
    tax_amount numeric(14,2),
    total numeric(14,2),
    currency character(3) DEFAULT 'THB'::bpchar NOT NULL,
    notes text,
    terms text,
    converted_to_invoice_id uuid,
    project_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    external_groups jsonb DEFAULT '[]'::jsonb NOT NULL,
    ctl_items jsonb DEFAULT '[]'::jsonb NOT NULL,
    parts_subtotal numeric(14,2) DEFAULT 0 NOT NULL,
    shipping_total numeric(14,2) DEFAULT 0 NOT NULL,
    import_tax_total numeric(14,2) DEFAULT 0 NOT NULL,
    ctl_total numeric(14,2) DEFAULT 0 NOT NULL,
    sent_at timestamp with time zone,
    accepted_at timestamp with time zone,
    description text,
    location character varying(255),
    company_id uuid,
    revised_from_id uuid,
    CONSTRAINT chk_quotations_ctl_items_is_array CHECK ((jsonb_typeof(ctl_items) = 'array'::text)),
    CONSTRAINT chk_quotations_external_groups_is_array CHECK ((jsonb_typeof(external_groups) = 'array'::text))
);


ALTER TABLE sales.quotations OWNER TO postgres;

--
-- Name: COLUMN quotations.external_groups; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.external_groups IS 'DEPRECATED for writes: prefer sales.quotation_external_groups + quotation_external_parts. May remain as read cache/export snapshot.';


--
-- Name: COLUMN quotations.ctl_items; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.ctl_items IS 'Array of CTL line objects: key, label, included, price, note?, days?, technicians?, dayDescriptions?';


--
-- Name: COLUMN quotations.parts_subtotal; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.parts_subtotal IS 'Snapshot: sum of customer-facing part lines before document discount';


--
-- Name: COLUMN quotations.shipping_total; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.shipping_total IS 'Snapshot: sum of customer shipping lines';


--
-- Name: COLUMN quotations.import_tax_total; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.import_tax_total IS 'Snapshot: sum of import tax on the quotation';


--
-- Name: COLUMN quotations.ctl_total; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.ctl_total IS 'Snapshot: sum of included CTL line totals';


--
-- Name: COLUMN quotations.revised_from_id; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.revised_from_id IS 'v186: the quotation this row is a Revision of, if any. NULL for every quotation that is not itself a Revision (including every row that existed before this column). Set once, at Revision-creation time, and never updated afterward.';


--
-- Name: recurring_invoice_template_lines; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.recurring_invoice_template_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    template_id uuid NOT NULL,
    item_id uuid,
    description text NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit_price numeric(14,2) NOT NULL,
    total numeric(14,2) GENERATED ALWAYS AS ((quantity * unit_price)) STORED,
    sort_order integer DEFAULT 0 NOT NULL
);


ALTER TABLE sales.recurring_invoice_template_lines OWNER TO postgres;

--
-- Name: recurring_invoice_templates; Type: TABLE; Schema: sales; Owner: postgres
--

CREATE TABLE sales.recurring_invoice_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    client_id uuid,
    client_name text NOT NULL,
    client_email text,
    client_address text,
    frequency sales.recurring_frequency NOT NULL,
    start_date date NOT NULL,
    end_date date,
    next_due_date date NOT NULL,
    due_days integer DEFAULT 0 NOT NULL,
    status sales.recurring_status DEFAULT 'active'::sales.recurring_status NOT NULL,
    subtotal numeric(14,2) DEFAULT 0 NOT NULL,
    tax_rate numeric(5,2),
    tax_amount numeric(14,2) GENERATED ALWAYS AS (round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2)) STORED,
    total numeric(14,2) GENERATED ALWAYS AS ((subtotal + round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2))) STORED,
    currency character(3) DEFAULT 'USD'::bpchar NOT NULL,
    generated_count integer DEFAULT 0 NOT NULL,
    last_generated_date date,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE sales.recurring_invoice_templates OWNER TO postgres;

--
-- Name: schema_migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schema_migrations ALTER COLUMN id SET DEFAULT nextval('public.schema_migrations_id_seq'::regclass);


--
-- Name: accounts accounts_pkey; Type: CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.accounts
    ADD CONSTRAINT accounts_pkey PRIMARY KEY (id);


--
-- Name: budget_categories budget_categories_pkey; Type: CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.budget_categories
    ADD CONSTRAINT budget_categories_pkey PRIMARY KEY (id);


--
-- Name: budgets budgets_pkey; Type: CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.budgets
    ADD CONSTRAINT budgets_pkey PRIMARY KEY (id);


--
-- Name: journal_entries journal_entries_pkey; Type: CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.journal_entries
    ADD CONSTRAINT journal_entries_pkey PRIMARY KEY (id);


--
-- Name: journal_entry_lines journal_entry_lines_pkey; Type: CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.journal_entry_lines
    ADD CONSTRAINT journal_entry_lines_pkey PRIMARY KEY (id);


--
-- Name: petty_cash petty_cash_pkey; Type: CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.petty_cash
    ADD CONSTRAINT petty_cash_pkey PRIMARY KEY (id);


--
-- Name: assets assets_pkey; Type: CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.assets
    ADD CONSTRAINT assets_pkey PRIMARY KEY (id);


--
-- Name: tool_checkouts tool_checkouts_pkey; Type: CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_checkouts
    ADD CONSTRAINT tool_checkouts_pkey PRIMARY KEY (id);


--
-- Name: tool_maintenance tool_maintenance_pkey; Type: CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_maintenance
    ADD CONSTRAINT tool_maintenance_pkey PRIMARY KEY (id);


--
-- Name: tools tools_pkey; Type: CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tools
    ADD CONSTRAINT tools_pkey PRIMARY KEY (id);


--
-- Name: workflow_rules workflow_rules_pkey; Type: CONSTRAINT; Schema: automation; Owner: postgres
--

ALTER TABLE ONLY automation.workflow_rules
    ADD CONSTRAINT workflow_rules_pkey PRIMARY KEY (id);


--
-- Name: activity_log activity_log_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.activity_log
    ADD CONSTRAINT activity_log_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (id);


--
-- Name: employees employees_user_id_unique; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.employees
    ADD CONSTRAINT employees_user_id_unique UNIQUE (user_id);


--
-- Name: modules modules_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.modules
    ADD CONSTRAINT modules_pkey PRIMARY KEY (id);


--
-- Name: notification_preferences notification_preferences_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.notification_preferences
    ADD CONSTRAINT notification_preferences_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: organization organization_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.organization
    ADD CONSTRAINT organization_pkey PRIMARY KEY (id);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: reminders reminders_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.reminders
    ADD CONSTRAINT reminders_pkey PRIMARY KEY (id);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (role_id, permission_id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: organization uq_organization_singleton; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.organization
    ADD CONSTRAINT uq_organization_singleton UNIQUE (singleton);


--
-- Name: user_accounts user_accounts_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_accounts
    ADD CONSTRAINT user_accounts_pkey PRIMARY KEY (user_id);


--
-- Name: user_department_transfers user_department_transfers_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_department_transfers
    ADD CONSTRAINT user_department_transfers_pkey PRIMARY KEY (id);


--
-- Name: user_invites user_invites_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_invites
    ADD CONSTRAINT user_invites_pkey PRIMARY KEY (id);


--
-- Name: user_profiles user_profiles_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_profiles
    ADD CONSTRAINT user_profiles_pkey PRIMARY KEY (user_id);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (user_id, role_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id);


--
-- Name: contacts contacts_pkey; Type: CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.contacts
    ADD CONSTRAINT contacts_pkey PRIMARY KEY (id);


--
-- Name: interactions interactions_pkey; Type: CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.interactions
    ADD CONSTRAINT interactions_pkey PRIMARY KEY (id);


--
-- Name: doc_templates doc_templates_pkey; Type: CONSTRAINT; Schema: documents; Owner: postgres
--

ALTER TABLE ONLY documents.doc_templates
    ADD CONSTRAINT doc_templates_pkey PRIMARY KEY (id);


--
-- Name: generated_docs generated_docs_pkey; Type: CONSTRAINT; Schema: documents; Owner: postgres
--

ALTER TABLE ONLY documents.generated_docs
    ADD CONSTRAINT generated_docs_pkey PRIMARY KEY (id);


--
-- Name: shared_documents shared_documents_pkey; Type: CONSTRAINT; Schema: documents; Owner: postgres
--

ALTER TABLE ONLY documents.shared_documents
    ADD CONSTRAINT shared_documents_pkey PRIMARY KEY (id);


--
-- Name: vehicle_logs vehicle_logs_pkey; Type: CONSTRAINT; Schema: fleet; Owner: postgres
--

ALTER TABLE ONLY fleet.vehicle_logs
    ADD CONSTRAINT vehicle_logs_pkey PRIMARY KEY (id);


--
-- Name: vehicles vehicles_pkey; Type: CONSTRAINT; Schema: fleet; Owner: postgres
--

ALTER TABLE ONLY fleet.vehicles
    ADD CONSTRAINT vehicles_pkey PRIMARY KEY (id);


--
-- Name: attendance_photo_uploads attendance_photo_uploads_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.attendance_photo_uploads
    ADD CONSTRAINT attendance_photo_uploads_pkey PRIMARY KEY (id);


--
-- Name: attendance_records attendance_records_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.attendance_records
    ADD CONSTRAINT attendance_records_pkey PRIMARY KEY (id);


--
-- Name: attendance_windows attendance_windows_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.attendance_windows
    ADD CONSTRAINT attendance_windows_pkey PRIMARY KEY (id);


--
-- Name: certifications certifications_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.certifications
    ADD CONSTRAINT certifications_pkey PRIMARY KEY (id);


--
-- Name: clock_attendance clock_attendance_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.clock_attendance
    ADD CONSTRAINT clock_attendance_pkey PRIMARY KEY (id);


--
-- Name: company_holidays company_holidays_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_holidays
    ADD CONSTRAINT company_holidays_pkey PRIMARY KEY (id);


--
-- Name: company_working_schedule_days company_working_schedule_days_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_working_schedule_days
    ADD CONSTRAINT company_working_schedule_days_pkey PRIMARY KEY (id);


--
-- Name: company_working_schedules company_working_schedules_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_working_schedules
    ADD CONSTRAINT company_working_schedules_pkey PRIMARY KEY (id);


--
-- Name: compensation compensation_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.compensation
    ADD CONSTRAINT compensation_pkey PRIMARY KEY (id);


--
-- Name: device_scans device_scans_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.device_scans
    ADD CONSTRAINT device_scans_pkey PRIMARY KEY (id);


--
-- Name: expense_claim_items expense_claim_items_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.expense_claim_items
    ADD CONSTRAINT expense_claim_items_pkey PRIMARY KEY (id);


--
-- Name: expense_claims expense_claims_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.expense_claims
    ADD CONSTRAINT expense_claims_pkey PRIMARY KEY (id);


--
-- Name: leave_balance_adjustments leave_balance_adjustments_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_balance_adjustments
    ADD CONSTRAINT leave_balance_adjustments_pkey PRIMARY KEY (id);


--
-- Name: leave_balances leave_balances_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_balances
    ADD CONSTRAINT leave_balances_pkey PRIMARY KEY (id);


--
-- Name: leave_requests leave_requests_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_requests
    ADD CONSTRAINT leave_requests_pkey PRIMARY KEY (id);


--
-- Name: payroll_calculation_snapshots payroll_calculation_snapshots_payroll_record_id_key; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_calculation_snapshots
    ADD CONSTRAINT payroll_calculation_snapshots_payroll_record_id_key UNIQUE (payroll_record_id);


--
-- Name: payroll_calculation_snapshots payroll_calculation_snapshots_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_calculation_snapshots
    ADD CONSTRAINT payroll_calculation_snapshots_pkey PRIMARY KEY (id);


--
-- Name: payroll_components payroll_components_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_components
    ADD CONSTRAINT payroll_components_pkey PRIMARY KEY (id);


--
-- Name: payroll_line_items payroll_line_items_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_line_items
    ADD CONSTRAINT payroll_line_items_pkey PRIMARY KEY (id);


--
-- Name: payroll_periods payroll_periods_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_periods
    ADD CONSTRAINT payroll_periods_pkey PRIMARY KEY (id);


--
-- Name: payroll_policy_settings payroll_policy_settings_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_policy_settings
    ADD CONSTRAINT payroll_policy_settings_pkey PRIMARY KEY (id);


--
-- Name: payroll_records payroll_records_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_records
    ADD CONSTRAINT payroll_records_pkey PRIMARY KEY (id);


--
-- Name: training_participants training_participants_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.training_participants
    ADD CONSTRAINT training_participants_pkey PRIMARY KEY (id);


--
-- Name: training_records training_records_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.training_records
    ADD CONSTRAINT training_records_pkey PRIMARY KEY (id);


--
-- Name: company_holidays uq_company_holidays_date; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_holidays
    ADD CONSTRAINT uq_company_holidays_date UNIQUE (holiday_date);


--
-- Name: company_working_schedule_days uq_company_schedule_day; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_working_schedule_days
    ADD CONSTRAINT uq_company_schedule_day UNIQUE (schedule_id, day_of_week);


--
-- Name: work_assignments work_assignments_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_assignments
    ADD CONSTRAINT work_assignments_pkey PRIMARY KEY (id);


--
-- Name: work_progress_updates work_progress_updates_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_progress_updates
    ADD CONSTRAINT work_progress_updates_pkey PRIMARY KEY (id);


--
-- Name: work_sessions work_sessions_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_sessions
    ADD CONSTRAINT work_sessions_pkey PRIMARY KEY (id);


--
-- Name: working_schedules working_schedules_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.working_schedules
    ADD CONSTRAINT working_schedules_pkey PRIMARY KEY (id);


--
-- Name: borrow_lines borrow_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_lines
    ADD CONSTRAINT borrow_lines_pkey PRIMARY KEY (id);


--
-- Name: borrow_records borrow_records_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_records
    ADD CONSTRAINT borrow_records_pkey PRIMARY KEY (id);


--
-- Name: borrow_returns borrow_returns_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_returns
    ADD CONSTRAINT borrow_returns_pkey PRIMARY KEY (id);


--
-- Name: brands brands_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.brands
    ADD CONSTRAINT brands_pkey PRIMARY KEY (id);


--
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- Name: item_categories item_categories_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_categories
    ADD CONSTRAINT item_categories_pkey PRIMARY KEY (id);


--
-- Name: item_equivalent_groups item_equivalent_groups_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_equivalent_groups
    ADD CONSTRAINT item_equivalent_groups_pkey PRIMARY KEY (id);


--
-- Name: item_lots item_lots_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_lots
    ADD CONSTRAINT item_lots_pkey PRIMARY KEY (id);


--
-- Name: item_suppliers item_suppliers_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_suppliers
    ADD CONSTRAINT item_suppliers_pkey PRIMARY KEY (id);


--
-- Name: item_units item_units_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_units
    ADD CONSTRAINT item_units_pkey PRIMARY KEY (id);


--
-- Name: items items_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_pkey PRIMARY KEY (id);


--
-- Name: pending_receipt_lines pending_receipt_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.pending_receipt_lines
    ADD CONSTRAINT pending_receipt_lines_pkey PRIMARY KEY (id);


--
-- Name: pending_receipts pending_receipts_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.pending_receipts
    ADD CONSTRAINT pending_receipts_pkey PRIMARY KEY (id);


--
-- Name: purchase_receipt_lines purchase_receipt_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipt_lines
    ADD CONSTRAINT purchase_receipt_lines_pkey PRIMARY KEY (id);


--
-- Name: purchase_receipts purchase_receipts_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipts
    ADD CONSTRAINT purchase_receipts_pkey PRIMARY KEY (id);


--
-- Name: requisition_lines requisition_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_pkey PRIMARY KEY (id);


--
-- Name: requisitions requisitions_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisitions
    ADD CONSTRAINT requisitions_pkey PRIMARY KEY (id);


--
-- Name: stock_adjustment_lines stock_adjustment_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_pkey PRIMARY KEY (id);


--
-- Name: stock_adjustments stock_adjustments_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustments
    ADD CONSTRAINT stock_adjustments_pkey PRIMARY KEY (id);


--
-- Name: stock_balances stock_balances_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_balances
    ADD CONSTRAINT stock_balances_pkey PRIMARY KEY (id);


--
-- Name: stock_count_lines stock_count_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_count_lines
    ADD CONSTRAINT stock_count_lines_pkey PRIMARY KEY (id);


--
-- Name: stock_counts stock_counts_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_counts
    ADD CONSTRAINT stock_counts_pkey PRIMARY KEY (id);


--
-- Name: stock_disposal_lines stock_disposal_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposal_lines
    ADD CONSTRAINT stock_disposal_lines_pkey PRIMARY KEY (id);


--
-- Name: stock_disposals stock_disposals_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposals
    ADD CONSTRAINT stock_disposals_pkey PRIMARY KEY (id);


--
-- Name: stock_ledger stock_ledger_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_pkey PRIMARY KEY (id);


--
-- Name: stock_location_balances stock_location_balances_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_location_balances
    ADD CONSTRAINT stock_location_balances_pkey PRIMARY KEY (id);


--
-- Name: stock_reservations stock_reservations_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_reservations
    ADD CONSTRAINT stock_reservations_pkey PRIMARY KEY (id);


--
-- Name: stock_transfer_lines stock_transfer_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_pkey PRIMARY KEY (id);


--
-- Name: stock_transfers stock_transfers_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfers
    ADD CONSTRAINT stock_transfers_pkey PRIMARY KEY (id);


--
-- Name: supplier_return_lines supplier_return_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_return_lines
    ADD CONSTRAINT supplier_return_lines_pkey PRIMARY KEY (id);


--
-- Name: supplier_returns supplier_returns_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_returns
    ADD CONSTRAINT supplier_returns_pkey PRIMARY KEY (id);


--
-- Name: units units_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.units
    ADD CONSTRAINT units_pkey PRIMARY KEY (id);


--
-- Name: companies uq_companies_barcode_letter; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.companies
    ADD CONSTRAINT uq_companies_barcode_letter UNIQUE (barcode_letter);


--
-- Name: companies uq_companies_code; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.companies
    ADD CONSTRAINT uq_companies_code UNIQUE (code);


--
-- Name: item_categories uq_item_categories_code; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_categories
    ADD CONSTRAINT uq_item_categories_code UNIQUE (code);


--
-- Name: pending_receipts uq_pending_receipts_source_group; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.pending_receipts
    ADD CONSTRAINT uq_pending_receipts_source_group UNIQUE (source_type, source_id, external_group_id);


--
-- Name: stock_count_lines uq_stock_count_lines_key; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_count_lines
    ADD CONSTRAINT uq_stock_count_lines_key UNIQUE NULLS NOT DISTINCT (count_id, item_id, location_id, lot_id);


--
-- Name: stock_balances uq_stock_balances_key; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_balances
    ADD CONSTRAINT uq_stock_balances_key UNIQUE NULLS NOT DISTINCT (item_id, warehouse_id, lot_id);


--
-- Name: stock_location_balances uq_stock_location_balances_key; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_location_balances
    ADD CONSTRAINT uq_stock_location_balances_key UNIQUE NULLS NOT DISTINCT (item_id, warehouse_id, lot_id, location_id);


--
-- Name: warehouse_locations uq_warehouse_locations_id_warehouse; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.warehouse_locations
    ADD CONSTRAINT uq_warehouse_locations_id_warehouse UNIQUE (id, warehouse_id);


--
-- Name: warehouse_locations warehouse_locations_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.warehouse_locations
    ADD CONSTRAINT warehouse_locations_pkey PRIMARY KEY (id);


--
-- Name: warehouses warehouses_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.warehouses
    ADD CONSTRAINT warehouses_pkey PRIMARY KEY (id);


--
-- Name: contracts contracts_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.contracts
    ADD CONSTRAINT contracts_pkey PRIMARY KEY (id);


--
-- Name: job_part_stock_reservations job_part_stock_reservations_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_part_stock_reservations
    ADD CONSTRAINT job_part_stock_reservations_pkey PRIMARY KEY (id);


--
-- Name: job_part_usages job_part_usages_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_part_usages
    ADD CONSTRAINT job_part_usages_pkey PRIMARY KEY (id);


--
-- Name: job_parts job_parts_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_pkey PRIMARY KEY (id);


--
-- Name: maintenance_schedules maintenance_schedules_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.maintenance_schedules
    ADD CONSTRAINT maintenance_schedules_pkey PRIMARY KEY (id);


--
-- Name: qc_checklist_items qc_checklist_items_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_checklist_items
    ADD CONSTRAINT qc_checklist_items_pkey PRIMARY KEY (id);


--
-- Name: qc_inspections qc_inspections_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_inspections
    ADD CONSTRAINT qc_inspections_pkey PRIMARY KEY (id);


--
-- Name: safety_corrective_actions safety_corrective_actions_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_corrective_actions
    ADD CONSTRAINT safety_corrective_actions_pkey PRIMARY KEY (id);


--
-- Name: safety_incidents safety_incidents_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_incidents
    ADD CONSTRAINT safety_incidents_pkey PRIMARY KEY (id);


--
-- Name: scheduled_jobs scheduled_jobs_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.scheduled_jobs
    ADD CONSTRAINT scheduled_jobs_pkey PRIMARY KEY (id);


--
-- Name: technician_reports technician_reports_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT technician_reports_pkey PRIMARY KEY (id);


--
-- Name: work_orders work_orders_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_orders
    ADD CONSTRAINT work_orders_pkey PRIMARY KEY (id);


--
-- Name: kpi_goals kpi_goals_pkey; Type: CONSTRAINT; Schema: performance; Owner: postgres
--

ALTER TABLE ONLY performance.kpi_goals
    ADD CONSTRAINT kpi_goals_pkey PRIMARY KEY (id);


--
-- Name: client_access_tokens client_access_tokens_pkey; Type: CONSTRAINT; Schema: portal; Owner: postgres
--

ALTER TABLE ONLY portal.client_access_tokens
    ADD CONSTRAINT client_access_tokens_pkey PRIMARY KEY (id);


--
-- Name: client_feedback client_feedback_pkey; Type: CONSTRAINT; Schema: portal; Owner: postgres
--

ALTER TABLE ONLY portal.client_feedback
    ADD CONSTRAINT client_feedback_pkey PRIMARY KEY (id);


--
-- Name: purchase_order_lines purchase_order_lines_pkey; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_order_lines
    ADD CONSTRAINT purchase_order_lines_pkey PRIMARY KEY (id);


--
-- Name: purchase_orders purchase_orders_pkey; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_orders
    ADD CONSTRAINT purchase_orders_pkey PRIMARY KEY (id);


--
-- Name: quote_request_lines quote_request_lines_pkey; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.quote_request_lines
    ADD CONSTRAINT quote_request_lines_pkey PRIMARY KEY (id);


--
-- Name: quote_requests quote_requests_pkey; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.quote_requests
    ADD CONSTRAINT quote_requests_pkey PRIMARY KEY (id);


--
-- Name: supplier_quote_lines supplier_quote_lines_pkey; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.supplier_quote_lines
    ADD CONSTRAINT supplier_quote_lines_pkey PRIMARY KEY (id);


--
-- Name: supplier_quotes supplier_quotes_pkey; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.supplier_quotes
    ADD CONSTRAINT supplier_quotes_pkey PRIMARY KEY (id);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);


--
-- Name: suppliers uq_suppliers_abbreviation; Type: CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.suppliers
    ADD CONSTRAINT uq_suppliers_abbreviation UNIQUE (abbreviation);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: time_entries time_entries_pkey; Type: CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.time_entries
    ADD CONSTRAINT time_entries_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations PK_62441bec32630ced9e4cccae336; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schema_migrations
    ADD CONSTRAINT "PK_62441bec32630ced9e4cccae336" PRIMARY KEY (id);


--
-- Name: invoice_lines invoice_lines_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoice_lines
    ADD CONSTRAINT invoice_lines_pkey PRIMARY KEY (id);


--
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: quotation_external_groups quotation_external_groups_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_external_groups
    ADD CONSTRAINT quotation_external_groups_pkey PRIMARY KEY (id);


--
-- Name: quotation_external_parts quotation_external_parts_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_external_parts
    ADD CONSTRAINT quotation_external_parts_pkey PRIMARY KEY (id);


--
-- Name: quotation_lines quotation_lines_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_lines
    ADD CONSTRAINT quotation_lines_pkey PRIMARY KEY (id);


--
-- Name: quotations quotations_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT quotations_pkey PRIMARY KEY (id);


--
-- Name: recurring_invoice_template_lines recurring_invoice_template_lines_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.recurring_invoice_template_lines
    ADD CONSTRAINT recurring_invoice_template_lines_pkey PRIMARY KEY (id);


--
-- Name: recurring_invoice_templates recurring_invoice_templates_pkey; Type: CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.recurring_invoice_templates
    ADD CONSTRAINT recurring_invoice_templates_pkey PRIMARY KEY (id);


--
-- Name: idx_accounts_code; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE UNIQUE INDEX idx_accounts_code ON accounting.accounts USING btree (code);


--
-- Name: idx_accounts_type; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_accounts_type ON accounting.accounts USING btree (type);


--
-- Name: idx_budget_categories_budget_id; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_budget_categories_budget_id ON accounting.budget_categories USING btree (budget_id);


--
-- Name: idx_budgets_status; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_budgets_status ON accounting.budgets USING btree (status);


--
-- Name: idx_journal_entries_date; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_journal_entries_date ON accounting.journal_entries USING btree (date);


--
-- Name: idx_journal_entries_entry_number; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE UNIQUE INDEX idx_journal_entries_entry_number ON accounting.journal_entries USING btree (entry_number);


--
-- Name: idx_journal_entries_status; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_journal_entries_status ON accounting.journal_entries USING btree (status);


--
-- Name: idx_journal_entry_lines_account_id; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_journal_entry_lines_account_id ON accounting.journal_entry_lines USING btree (account_id);


--
-- Name: idx_journal_entry_lines_journal_entry_id; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_journal_entry_lines_journal_entry_id ON accounting.journal_entry_lines USING btree (journal_entry_id);


--
-- Name: idx_petty_cash_created_by_date; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_petty_cash_created_by_date ON accounting.petty_cash USING btree (created_by, date);


--
-- Name: idx_petty_cash_project_id; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_petty_cash_project_id ON accounting.petty_cash USING btree (project_id);


--
-- Name: idx_assets_asset_tag; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE UNIQUE INDEX idx_assets_asset_tag ON assets.assets USING btree (asset_tag);


--
-- Name: idx_assets_category; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_assets_category ON assets.assets USING btree (category);


--
-- Name: idx_assets_status; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_assets_status ON assets.assets USING btree (status);


--
-- Name: idx_tool_checkouts_status; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_tool_checkouts_status ON assets.tool_checkouts USING btree (status);


--
-- Name: idx_tool_checkouts_tool_id; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_tool_checkouts_tool_id ON assets.tool_checkouts USING btree (tool_id);


--
-- Name: idx_tool_maintenance_scheduled_date; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_tool_maintenance_scheduled_date ON assets.tool_maintenance USING btree (scheduled_date);


--
-- Name: idx_tool_maintenance_status; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_tool_maintenance_status ON assets.tool_maintenance USING btree (status);


--
-- Name: idx_tool_maintenance_tool_id; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_tool_maintenance_tool_id ON assets.tool_maintenance USING btree (tool_id);


--
-- Name: idx_tools_category; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_tools_category ON assets.tools USING btree (category);


--
-- Name: idx_tools_code; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE UNIQUE INDEX idx_tools_code ON assets.tools USING btree (code);


--
-- Name: idx_tools_status; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_tools_status ON assets.tools USING btree (status);


--
-- Name: idx_workflow_rules_enabled; Type: INDEX; Schema: automation; Owner: postgres
--

CREATE INDEX idx_workflow_rules_enabled ON automation.workflow_rules USING btree (is_enabled);


--
-- Name: idx_activity_log_actor_user_id; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_activity_log_actor_user_id ON core.activity_log USING btree (actor_user_id);


--
-- Name: idx_activity_log_created_at; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_activity_log_created_at ON core.activity_log USING btree (created_at);


--
-- Name: idx_activity_log_entity; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_activity_log_entity ON core.activity_log USING btree (entity_type, entity_id);


--
-- Name: idx_audit_logs_actor_user_id; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_audit_logs_actor_user_id ON core.audit_logs USING btree (actor_user_id);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_audit_logs_created_at ON core.audit_logs USING btree (created_at);


--
-- Name: idx_audit_logs_module_id; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_audit_logs_module_id ON core.audit_logs USING btree (module_id);


--
-- Name: idx_audit_logs_severity; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_audit_logs_severity ON core.audit_logs USING btree (severity);


--
-- Name: idx_departments_code; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_departments_code ON core.departments USING btree (code);


--
-- Name: idx_departments_name; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_departments_name ON core.departments USING btree (lower(name));


--
-- Name: idx_employees_employee_code; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_employees_employee_code ON core.employees USING btree (employee_code) WHERE (employee_code IS NOT NULL);


--
-- Name: idx_modules_code; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_modules_code ON core.modules USING btree (code);


--
-- Name: idx_notification_prefs_user_module_channel; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_notification_prefs_user_module_channel ON core.notification_preferences USING btree (user_id, module_id, channel);


--
-- Name: idx_notifications_user_id; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_notifications_user_id ON core.notifications USING btree (user_id);


--
-- Name: idx_notifications_user_is_read; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_notifications_user_is_read ON core.notifications USING btree (user_id, is_read);


--
-- Name: idx_permissions_code; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_permissions_code ON core.permissions USING btree (code);


--
-- Name: idx_permissions_module_action; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_permissions_module_action ON core.permissions USING btree (module_id, action);


--
-- Name: idx_reminders_created_by_due_date; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_reminders_created_by_due_date ON core.reminders USING btree (created_by, due_date);


--
-- Name: idx_reminders_created_by_status; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_reminders_created_by_status ON core.reminders USING btree (created_by, status);


--
-- Name: idx_roles_department_name; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_roles_department_name ON core.roles USING btree (department_id, lower(name)) WHERE (is_system_role = false);


--
-- Name: idx_roles_system_name; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_roles_system_name ON core.roles USING btree (lower(name)) WHERE (is_system_role = true);


--
-- Name: idx_user_accounts_external_subject; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_user_accounts_external_subject ON core.user_accounts USING btree (external_subject) WHERE (external_subject IS NOT NULL);


--
-- Name: idx_user_accounts_username_lower; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_user_accounts_username_lower ON core.user_accounts USING btree (lower(username));


--
-- Name: idx_user_department_transfers_date; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_user_department_transfers_date ON core.user_department_transfers USING btree (transferred_at DESC);


--
-- Name: idx_user_department_transfers_user; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_user_department_transfers_user ON core.user_department_transfers USING btree (user_id, transferred_at DESC);


--
-- Name: idx_user_invites_email; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_user_invites_email ON core.user_invites USING btree (email);


--
-- Name: idx_user_invites_token; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_user_invites_token ON core.user_invites USING btree (token);


--
-- Name: idx_user_profiles_email_lower; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_user_profiles_email_lower ON core.user_profiles USING btree (lower(email)) WHERE (email IS NOT NULL);


--
-- Name: idx_users_email_lower; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_users_email_lower ON core.users USING btree (lower(email)) WHERE (email IS NOT NULL);


--
-- Name: idx_users_employee_code; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_users_employee_code ON core.users USING btree (employee_code) WHERE (employee_code IS NOT NULL);


--
-- Name: idx_users_external_subject; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_users_external_subject ON core.users USING btree (external_subject);


--
-- Name: idx_users_username_lower; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_users_username_lower ON core.users USING btree (lower(username));


--
-- Name: idx_crm_clients_assigned_to; Type: INDEX; Schema: crm; Owner: postgres
--

CREATE INDEX idx_crm_clients_assigned_to ON crm.clients USING btree (assigned_to);


--
-- Name: idx_crm_clients_pipeline_stage; Type: INDEX; Schema: crm; Owner: postgres
--

CREATE INDEX idx_crm_clients_pipeline_stage ON crm.clients USING btree (pipeline_stage);


--
-- Name: idx_crm_clients_status; Type: INDEX; Schema: crm; Owner: postgres
--

CREATE INDEX idx_crm_clients_status ON crm.clients USING btree (status);


--
-- Name: idx_crm_contacts_client_id; Type: INDEX; Schema: crm; Owner: postgres
--

CREATE INDEX idx_crm_contacts_client_id ON crm.contacts USING btree (client_id);


--
-- Name: idx_crm_contacts_one_primary; Type: INDEX; Schema: crm; Owner: postgres
--

CREATE UNIQUE INDEX idx_crm_contacts_one_primary ON crm.contacts USING btree (client_id) WHERE is_primary;


--
-- Name: idx_crm_interactions_client_id; Type: INDEX; Schema: crm; Owner: postgres
--

CREATE INDEX idx_crm_interactions_client_id ON crm.interactions USING btree (client_id);


--
-- Name: idx_crm_interactions_occurred_on; Type: INDEX; Schema: crm; Owner: postgres
--

CREATE INDEX idx_crm_interactions_occurred_on ON crm.interactions USING btree (occurred_on);


--
-- Name: idx_doc_templates_category; Type: INDEX; Schema: documents; Owner: postgres
--

CREATE INDEX idx_doc_templates_category ON documents.doc_templates USING btree (category);


--
-- Name: idx_generated_docs_template_id; Type: INDEX; Schema: documents; Owner: postgres
--

CREATE INDEX idx_generated_docs_template_id ON documents.generated_docs USING btree (template_id);


--
-- Name: idx_shared_documents_entity; Type: INDEX; Schema: documents; Owner: postgres
--

CREATE INDEX idx_shared_documents_entity ON documents.shared_documents USING btree (entity_type, entity_id);


--
-- Name: idx_vehicle_logs_date; Type: INDEX; Schema: fleet; Owner: postgres
--

CREATE INDEX idx_vehicle_logs_date ON fleet.vehicle_logs USING btree (date);


--
-- Name: idx_vehicle_logs_vehicle_id; Type: INDEX; Schema: fleet; Owner: postgres
--

CREATE INDEX idx_vehicle_logs_vehicle_id ON fleet.vehicle_logs USING btree (vehicle_id);


--
-- Name: idx_vehicles_registration_number; Type: INDEX; Schema: fleet; Owner: postgres
--

CREATE UNIQUE INDEX idx_vehicles_registration_number ON fleet.vehicles USING btree (registration_number);


--
-- Name: idx_vehicles_status; Type: INDEX; Schema: fleet; Owner: postgres
--

CREATE INDEX idx_vehicles_status ON fleet.vehicles USING btree (status);


--
-- Name: idx_attendance_photo_uploads_identity; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_attendance_photo_uploads_identity ON hr.attendance_photo_uploads USING btree (user_id, upload_request_id);


--
-- Name: idx_attendance_records_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_attendance_records_date ON hr.attendance_records USING btree (date);


--
-- Name: idx_attendance_windows_code; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_attendance_windows_code ON hr.attendance_windows USING btree (code);


--
-- Name: idx_certifications_expiry_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_certifications_expiry_date ON hr.certifications USING btree (expiry_date);


--
-- Name: idx_certifications_member_id; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_certifications_member_id ON hr.certifications USING btree (member_id);


--
-- Name: idx_certifications_status; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_certifications_status ON hr.certifications USING btree (status);


--
-- Name: idx_clock_attendance_user_timestamp; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_clock_attendance_user_timestamp ON hr.clock_attendance USING btree (user_id, "timestamp");


--
-- Name: idx_company_schedule_days_schedule; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_company_schedule_days_schedule ON hr.company_working_schedule_days USING btree (schedule_id, day_of_week);


--
-- Name: idx_company_working_schedules_effective; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_company_working_schedules_effective ON hr.company_working_schedules USING btree (effective_date DESC);


--
-- Name: idx_compensation_employee_effective; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_compensation_employee_effective ON hr.compensation USING btree (employee_id, effective_date DESC);


--
-- Name: idx_device_scans_app_idempotency; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_device_scans_app_idempotency ON hr.device_scans USING btree (user_id, client_request_id) WHERE ((source)::text = 'app'::text);


--
-- Name: idx_device_scans_dedup; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_device_scans_dedup ON hr.device_scans USING btree (device_id, device_user_code, scanned_at);


--
-- Name: idx_device_scans_user; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_device_scans_user ON hr.device_scans USING btree (user_id);


--
-- Name: idx_device_scans_user_work_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_device_scans_user_work_date ON hr.device_scans USING btree (device_user_code, work_date);


--
-- Name: idx_device_scans_work_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_device_scans_work_date ON hr.device_scans USING btree (work_date);


--
-- Name: idx_expense_claim_items_expense_claim_id; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_expense_claim_items_expense_claim_id ON hr.expense_claim_items USING btree (expense_claim_id);


--
-- Name: idx_expense_claims_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_expense_claims_date ON hr.expense_claims USING btree (date);


--
-- Name: idx_expense_claims_status; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_expense_claims_status ON hr.expense_claims USING btree (status);


--
-- Name: idx_expense_claims_submitter_id; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_expense_claims_submitter_id ON hr.expense_claims USING btree (submitter_id);


--
-- Name: idx_leave_balance_adjustments_employee_year; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_leave_balance_adjustments_employee_year ON hr.leave_balance_adjustments USING btree (employee_id, year);


--
-- Name: idx_leave_balances_employee_year; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_leave_balances_employee_year ON hr.leave_balances USING btree (employee_id, year);


--
-- Name: idx_leave_requests_employee_dates; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_leave_requests_employee_dates ON hr.leave_requests USING btree (employee_id, start_date, end_date);


--
-- Name: idx_leave_requests_employee_id; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_leave_requests_employee_id ON hr.leave_requests USING btree (employee_id);


--
-- Name: idx_leave_requests_status; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_leave_requests_status ON hr.leave_requests USING btree (status);


--
-- Name: idx_payroll_components_code; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_payroll_components_code ON hr.payroll_components USING btree (code);


--
-- Name: idx_payroll_line_items_component; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_line_items_component ON hr.payroll_line_items USING btree (component_id);


--
-- Name: idx_payroll_line_items_record; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_line_items_record ON hr.payroll_line_items USING btree (payroll_record_id);


--
-- Name: idx_payroll_periods_dates; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_payroll_periods_dates ON hr.payroll_periods USING btree (period_start, period_end);


--
-- Name: idx_payroll_policy_settings_effective; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_policy_settings_effective ON hr.payroll_policy_settings USING btree (effective_date DESC);


--
-- Name: idx_payroll_records_created_by_pay_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_records_created_by_pay_date ON hr.payroll_records USING btree (created_by, pay_date);


--
-- Name: idx_payroll_records_employee_id; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_records_employee_id ON hr.payroll_records USING btree (employee_id);


--
-- Name: idx_payroll_records_period; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_records_period ON hr.payroll_records USING btree (payroll_period_id);


--
-- Name: idx_payroll_records_status; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_records_status ON hr.payroll_records USING btree (status);


--
-- Name: idx_training_participants_training_record_id; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_training_participants_training_record_id ON hr.training_participants USING btree (training_record_id);


--
-- Name: idx_training_records_category; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_training_records_category ON hr.training_records USING btree (category);


--
-- Name: idx_training_records_scheduled_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_training_records_scheduled_date ON hr.training_records USING btree (scheduled_date);


--
-- Name: idx_training_records_status; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_training_records_status ON hr.training_records USING btree (status);


--
-- Name: idx_work_assignments_project; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_assignments_project ON hr.work_assignments USING btree (project_id);


--
-- Name: idx_work_assignments_scheduled_job; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_assignments_scheduled_job ON hr.work_assignments USING btree (scheduled_job_id);


--
-- Name: idx_work_assignments_task; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_assignments_task ON hr.work_assignments USING btree (task_id);


--
-- Name: idx_work_assignments_user; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_assignments_user ON hr.work_assignments USING btree (user_id);


--
-- Name: idx_work_assignments_work_order; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_assignments_work_order ON hr.work_assignments USING btree (work_order_id);


--
-- Name: idx_work_progress_project; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_progress_project ON hr.work_progress_updates USING btree (project_id);


--
-- Name: idx_work_progress_scheduled_job; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_progress_scheduled_job ON hr.work_progress_updates USING btree (scheduled_job_id);


--
-- Name: idx_work_progress_task; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_progress_task ON hr.work_progress_updates USING btree (task_id);


--
-- Name: idx_work_progress_user; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_progress_user ON hr.work_progress_updates USING btree (user_id, occurred_at);


--
-- Name: idx_work_progress_work_order; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_progress_work_order ON hr.work_progress_updates USING btree (work_order_id);


--
-- Name: idx_work_sessions_one_open_per_employee; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_work_sessions_one_open_per_employee ON hr.work_sessions USING btree (user_id) WHERE (check_out_at IS NULL);


--
-- Name: idx_work_sessions_user; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_work_sessions_user ON hr.work_sessions USING btree (user_id);


--
-- Name: idx_working_schedules_employee_effective; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_working_schedules_employee_effective ON hr.working_schedules USING btree (employee_id, effective_date DESC);


--
-- Name: uq_attendance_records_employee_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX uq_attendance_records_employee_date ON hr.attendance_records USING btree (employee_id, date);


--
-- Name: uq_work_assignments_user_work_order; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX uq_work_assignments_user_work_order ON hr.work_assignments USING btree (user_id, work_order_id) WHERE (work_order_id IS NOT NULL);


--
-- Name: idx_inventory_borrow_lines_borrow_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_borrow_lines_borrow_id ON inventory.borrow_lines USING btree (borrow_id);


--
-- Name: idx_inventory_borrow_records_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_borrow_records_no ON inventory.borrow_records USING btree (borrow_no);


--
-- Name: idx_inventory_borrow_records_status_due; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_borrow_records_status_due ON inventory.borrow_records USING btree (status, due_date);


--
-- Name: idx_inventory_borrow_returns_borrow_line_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_borrow_returns_borrow_line_id ON inventory.borrow_returns USING btree (borrow_line_id);


--
-- Name: idx_inventory_companies_name; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_companies_name ON inventory.companies USING btree (name);


--
-- Name: idx_inventory_item_categories_name; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_item_categories_name ON inventory.item_categories USING btree (name);


--
-- Name: idx_inventory_item_lots_expiry_date; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_item_lots_expiry_date ON inventory.item_lots USING btree (expiry_date) WHERE (expiry_date IS NOT NULL);


--
-- Name: idx_inventory_item_lots_item_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_item_lots_item_id ON inventory.item_lots USING btree (item_id);


--
-- Name: idx_inventory_item_lots_item_lot_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_item_lots_item_lot_no ON inventory.item_lots USING btree (item_id, lot_no);


--
-- Name: idx_inventory_item_suppliers_item_supplier; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_item_suppliers_item_supplier ON inventory.item_suppliers USING btree (item_id, supplier_id);


--
-- Name: idx_inventory_item_units_item_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_item_units_item_id ON inventory.item_units USING btree (item_id);


--
-- Name: idx_inventory_item_units_serial_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_item_units_serial_no ON inventory.item_units USING btree (serial_no);


--
-- Name: idx_inventory_item_units_status; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_item_units_status ON inventory.item_units USING btree (status);


--
-- Name: idx_inventory_items_is_active; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_items_is_active ON inventory.items USING btree (is_active);


--
-- Name: idx_inventory_items_item_type; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_items_item_type ON inventory.items USING btree (item_type);


--
-- Name: idx_inventory_items_part_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_items_part_no ON inventory.items USING btree (part_no) WHERE (part_no IS NOT NULL);


--
-- Name: idx_inventory_purchase_receipt_lines_po_line_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_purchase_receipt_lines_po_line_id ON inventory.purchase_receipt_lines USING btree (po_line_id) WHERE (po_line_id IS NOT NULL);


--
-- Name: idx_inventory_purchase_receipt_lines_receipt_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_purchase_receipt_lines_receipt_id ON inventory.purchase_receipt_lines USING btree (receipt_id);


--
-- Name: idx_inventory_purchase_receipts_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_purchase_receipts_no ON inventory.purchase_receipts USING btree (receipt_no);


--
-- Name: idx_inventory_requisition_lines_requisition_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_requisition_lines_requisition_id ON inventory.requisition_lines USING btree (requisition_id);


--
-- Name: idx_inventory_requisitions_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_requisitions_no ON inventory.requisitions USING btree (requisition_no);


--
-- Name: idx_inventory_stock_adjustment_lines_adjustment_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_adjustment_lines_adjustment_id ON inventory.stock_adjustment_lines USING btree (adjustment_id);


--
-- Name: idx_inventory_stock_adjustments_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_stock_adjustments_no ON inventory.stock_adjustments USING btree (adjustment_no);


--
-- Name: idx_inventory_stock_count_lines_count_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_count_lines_count_id ON inventory.stock_count_lines USING btree (count_id);


--
-- Name: idx_inventory_stock_counts_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_stock_counts_no ON inventory.stock_counts USING btree (count_no);


--
-- Name: idx_inventory_stock_disposal_lines_disposal_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_disposal_lines_disposal_id ON inventory.stock_disposal_lines USING btree (disposal_id);


--
-- Name: idx_inventory_stock_disposals_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_stock_disposals_no ON inventory.stock_disposals USING btree (disposal_no);


--
-- Name: idx_inventory_stock_reservations_reference; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_reservations_reference ON inventory.stock_reservations USING btree (reference_type, reference_id);


--
-- Name: idx_inventory_stock_transfer_lines_transfer_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_transfer_lines_transfer_id ON inventory.stock_transfer_lines USING btree (transfer_id);


--
-- Name: idx_inventory_stock_transfers_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_stock_transfers_no ON inventory.stock_transfers USING btree (transfer_no);


--
-- Name: idx_inventory_supplier_return_lines_receipt_line_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_supplier_return_lines_receipt_line_id ON inventory.supplier_return_lines USING btree (receipt_line_id) WHERE (receipt_line_id IS NOT NULL);


--
-- Name: idx_inventory_supplier_return_lines_return_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_supplier_return_lines_return_id ON inventory.supplier_return_lines USING btree (supplier_return_id);


--
-- Name: idx_inventory_supplier_returns_no; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_supplier_returns_no ON inventory.supplier_returns USING btree (return_no);


--
-- Name: idx_inventory_units_name; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_units_name ON inventory.units USING btree (name);


--
-- Name: idx_inventory_warehouse_locations_code; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_warehouse_locations_code ON inventory.warehouse_locations USING btree (warehouse_id, code);


--
-- Name: idx_inventory_warehouse_locations_one_default; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_warehouse_locations_one_default ON inventory.warehouse_locations USING btree (warehouse_id) WHERE is_default;


--
-- Name: idx_inventory_warehouses_code; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_warehouses_code ON inventory.warehouses USING btree (code);


--
-- Name: idx_inventory_warehouses_one_default; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_warehouses_one_default ON inventory.warehouses USING btree (is_default) WHERE is_default;


--
-- Name: idx_items_brand_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_items_brand_id ON inventory.items USING btree (brand_id);


--
-- Name: idx_items_equivalent_group_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_items_equivalent_group_id ON inventory.items USING btree (equivalent_group_id);


--
-- Name: idx_pending_receipt_lines_item; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_pending_receipt_lines_item ON inventory.pending_receipt_lines USING btree (item_id) WHERE (item_id IS NOT NULL);


--
-- Name: idx_pending_receipt_lines_receipt; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_pending_receipt_lines_receipt ON inventory.pending_receipt_lines USING btree (pending_receipt_id);


--
-- Name: idx_pending_receipt_lines_status; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_pending_receipt_lines_status ON inventory.pending_receipt_lines USING btree (status);


--
-- Name: idx_pending_receipts_source; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_pending_receipts_source ON inventory.pending_receipts USING btree (source_type, source_id);


--
-- Name: idx_pending_receipts_status; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_pending_receipts_status ON inventory.pending_receipts USING btree (status);


--
-- Name: idx_stock_ledger_item_created; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_stock_ledger_item_created ON inventory.stock_ledger USING btree (item_id, created_at DESC);


--
-- Name: idx_stock_ledger_wh_item_created; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_stock_ledger_wh_item_created ON inventory.stock_ledger USING btree (warehouse_id, item_id, created_at DESC);


--
-- Name: idx_stock_ledger_performed_by; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_stock_ledger_performed_by ON inventory.stock_ledger USING btree (performed_by);


--
-- Name: idx_stock_ledger_reference; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_stock_ledger_reference ON inventory.stock_ledger USING btree (reference_type, reference_id);


--
-- Name: idx_stock_ledger_warehouse_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_stock_ledger_warehouse_id ON inventory.stock_ledger USING btree (warehouse_id);


--
-- Name: idx_stock_ledger_work_order_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_stock_ledger_work_order_id ON inventory.stock_ledger USING btree (work_order_id);


--
-- Name: idx_stock_location_balances_location; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_stock_location_balances_location ON inventory.stock_location_balances USING btree (location_id);


--
-- Name: uq_brands_abbreviation; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX uq_brands_abbreviation ON inventory.brands USING btree (abbreviation);


--
-- Name: idx_contracts_client_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_contracts_client_id ON operations.contracts USING btree (client_id);


--
-- Name: idx_contracts_contract_number; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE UNIQUE INDEX idx_contracts_contract_number ON operations.contracts USING btree (contract_number);


--
-- Name: idx_contracts_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_contracts_status ON operations.contracts USING btree (status);


--
-- Name: idx_job_part_stock_reservations_job_part_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_part_stock_reservations_job_part_id ON operations.job_part_stock_reservations USING btree (job_part_id);


--
-- Name: idx_job_part_usages_job_part_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_part_usages_job_part_id ON operations.job_part_usages USING btree (job_part_id);


--
-- Name: idx_job_part_usages_user_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_part_usages_user_id ON operations.job_part_usages USING btree (user_id);


--
-- Name: idx_job_parts_issued_by; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_issued_by ON operations.job_parts USING btree (issued_by);


--
-- Name: idx_job_parts_item_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_item_id ON operations.job_parts USING btree (item_id);


--
-- Name: idx_job_parts_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_status ON operations.job_parts USING btree (status);


--
-- Name: idx_job_parts_technician_report_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_technician_report_id ON operations.job_parts USING btree (technician_report_id);


--
-- Name: idx_job_parts_warehouse_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_warehouse_id ON operations.job_parts USING btree (warehouse_id);


--
-- Name: idx_job_parts_work_order_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_work_order_id ON operations.job_parts USING btree (work_order_id);


--
-- Name: idx_job_parts_location_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_location_id ON operations.job_parts USING btree (location_id) WHERE (location_id IS NOT NULL);


--
-- Name: idx_job_parts_lot_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_lot_id ON operations.job_parts USING btree (lot_id) WHERE (lot_id IS NOT NULL);


--
-- Name: idx_job_parts_item_unit_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_item_unit_id ON operations.job_parts USING btree (item_unit_id) WHERE (item_unit_id IS NOT NULL);


--
-- Name: idx_job_parts_work_session_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_job_parts_work_session_id ON operations.job_parts USING btree (work_session_id);


--
-- Name: idx_maintenance_schedules_asset_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_maintenance_schedules_asset_id ON operations.maintenance_schedules USING btree (asset_id);


--
-- Name: idx_maintenance_schedules_scheduled_date; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_maintenance_schedules_scheduled_date ON operations.maintenance_schedules USING btree (scheduled_date);


--
-- Name: idx_maintenance_schedules_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_maintenance_schedules_status ON operations.maintenance_schedules USING btree (status);


--
-- Name: idx_qc_checklist_items_qc_inspection_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_qc_checklist_items_qc_inspection_id ON operations.qc_checklist_items USING btree (qc_inspection_id);


--
-- Name: idx_qc_inspections_inspection_number; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE UNIQUE INDEX idx_qc_inspections_inspection_number ON operations.qc_inspections USING btree (inspection_number);


--
-- Name: idx_qc_inspections_project_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_qc_inspections_project_id ON operations.qc_inspections USING btree (project_id);


--
-- Name: idx_qc_inspections_scheduled_date; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_qc_inspections_scheduled_date ON operations.qc_inspections USING btree (scheduled_date);


--
-- Name: idx_qc_inspections_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_qc_inspections_status ON operations.qc_inspections USING btree (status);


--
-- Name: idx_qc_inspections_type; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_qc_inspections_type ON operations.qc_inspections USING btree (type);


--
-- Name: idx_safety_corrective_actions_safety_incident_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_safety_corrective_actions_safety_incident_id ON operations.safety_corrective_actions USING btree (safety_incident_id);


--
-- Name: idx_safety_incidents_incident_date; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_safety_incidents_incident_date ON operations.safety_incidents USING btree (incident_date);


--
-- Name: idx_safety_incidents_severity; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_safety_incidents_severity ON operations.safety_incidents USING btree (severity);


--
-- Name: idx_safety_incidents_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_safety_incidents_status ON operations.safety_incidents USING btree (status);


--
-- Name: idx_safety_incidents_type; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_safety_incidents_type ON operations.safety_incidents USING btree (type);


--
-- Name: idx_scheduled_jobs_client_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_scheduled_jobs_client_id ON operations.scheduled_jobs USING btree (client_id);


--
-- Name: idx_scheduled_jobs_job_number; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE UNIQUE INDEX idx_scheduled_jobs_job_number ON operations.scheduled_jobs USING btree (job_number);


--
-- Name: idx_scheduled_jobs_scheduled_date; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_scheduled_jobs_scheduled_date ON operations.scheduled_jobs USING btree (scheduled_date);


--
-- Name: idx_scheduled_jobs_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_scheduled_jobs_status ON operations.scheduled_jobs USING btree (status);


--
-- Name: idx_technician_reports_date; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_technician_reports_date ON operations.technician_reports USING btree (date);


--
-- Name: idx_technician_reports_project_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_technician_reports_project_id ON operations.technician_reports USING btree (project_id);


--
-- Name: idx_technician_reports_report_number; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE UNIQUE INDEX idx_technician_reports_report_number ON operations.technician_reports USING btree (report_number);


--
-- Name: idx_technician_reports_scheduled_job_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_technician_reports_scheduled_job_id ON operations.technician_reports USING btree (scheduled_job_id);


--
-- Name: idx_technician_reports_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_technician_reports_status ON operations.technician_reports USING btree (status);


--
-- Name: idx_technician_reports_work_order_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_technician_reports_work_order_id ON operations.technician_reports USING btree (work_order_id);


--
-- Name: idx_technician_reports_work_session_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_technician_reports_work_session_id ON operations.technician_reports USING btree (work_session_id);


--
-- Name: idx_technician_reports_work_session_id_unique; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE UNIQUE INDEX idx_technician_reports_work_session_id_unique ON operations.technician_reports USING btree (work_session_id) WHERE (work_session_id IS NOT NULL);


--
-- Name: idx_work_orders_asset_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_work_orders_asset_id ON operations.work_orders USING btree (asset_id);


--
-- Name: idx_work_orders_number; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE UNIQUE INDEX idx_work_orders_number ON operations.work_orders USING btree (number);


--
-- Name: idx_work_orders_project_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_work_orders_project_id ON operations.work_orders USING btree (project_id);


--
-- Name: idx_work_orders_status; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_work_orders_status ON operations.work_orders USING btree (status);


--
-- Name: uq_job_part_stock_reservations_reservation_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE UNIQUE INDEX uq_job_part_stock_reservations_reservation_id ON operations.job_part_stock_reservations USING btree (stock_reservation_id);


--
-- Name: idx_kpi_goals_category; Type: INDEX; Schema: performance; Owner: postgres
--

CREATE INDEX idx_kpi_goals_category ON performance.kpi_goals USING btree (category);


--
-- Name: idx_kpi_goals_status; Type: INDEX; Schema: performance; Owner: postgres
--

CREATE INDEX idx_kpi_goals_status ON performance.kpi_goals USING btree (status);


--
-- Name: idx_portal_feedback_client_id; Type: INDEX; Schema: portal; Owner: postgres
--

CREATE INDEX idx_portal_feedback_client_id ON portal.client_feedback USING btree (client_id);


--
-- Name: idx_portal_feedback_token_id; Type: INDEX; Schema: portal; Owner: postgres
--

CREATE INDEX idx_portal_feedback_token_id ON portal.client_feedback USING btree (access_token_id);


--
-- Name: idx_portal_tokens_client_id; Type: INDEX; Schema: portal; Owner: postgres
--

CREATE INDEX idx_portal_tokens_client_id ON portal.client_access_tokens USING btree (client_id);


--
-- Name: idx_portal_tokens_token; Type: INDEX; Schema: portal; Owner: postgres
--

CREATE UNIQUE INDEX idx_portal_tokens_token ON portal.client_access_tokens USING btree (token);


--
-- Name: idx_procurement_po_lines_po_id; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_po_lines_po_id ON procurement.purchase_order_lines USING btree (purchase_order_id);


--
-- Name: idx_procurement_po_number; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE UNIQUE INDEX idx_procurement_po_number ON procurement.purchase_orders USING btree (number);


--
-- Name: idx_procurement_po_status; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_po_status ON procurement.purchase_orders USING btree (status);


--
-- Name: idx_procurement_po_supplier; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_po_supplier ON procurement.purchase_orders USING btree (supplier_id);


--
-- Name: idx_procurement_rfq_lines_rfq_id; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_rfq_lines_rfq_id ON procurement.quote_request_lines USING btree (quote_request_id);


--
-- Name: idx_procurement_rfq_number; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE UNIQUE INDEX idx_procurement_rfq_number ON procurement.quote_requests USING btree (request_number);


--
-- Name: idx_procurement_rfq_status; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_rfq_status ON procurement.quote_requests USING btree (status);


--
-- Name: idx_procurement_supplier_quote_lines_quote_id; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_supplier_quote_lines_quote_id ON procurement.supplier_quote_lines USING btree (supplier_quote_id);


--
-- Name: idx_procurement_supplier_quotes_rfq; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_supplier_quotes_rfq ON procurement.supplier_quotes USING btree (quote_request_id);


--
-- Name: idx_procurement_suppliers_status; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_suppliers_status ON procurement.suppliers USING btree (status);


--
-- Name: idx_projects_client_id; Type: INDEX; Schema: projects; Owner: postgres
--

CREATE INDEX idx_projects_client_id ON projects.projects USING btree (client_id);


--
-- Name: idx_projects_status; Type: INDEX; Schema: projects; Owner: postgres
--

CREATE INDEX idx_projects_status ON projects.projects USING btree (status);


--
-- Name: idx_tasks_project_status; Type: INDEX; Schema: projects; Owner: postgres
--

CREATE INDEX idx_tasks_project_status ON projects.tasks USING btree (project_id, status);


--
-- Name: idx_time_entries_created_by_start_time; Type: INDEX; Schema: projects; Owner: postgres
--

CREATE INDEX idx_time_entries_created_by_start_time ON projects.time_entries USING btree (created_by, start_time);


--
-- Name: idx_time_entries_project_id; Type: INDEX; Schema: projects; Owner: postgres
--

CREATE INDEX idx_time_entries_project_id ON projects.time_entries USING btree (project_id);


--
-- Name: idx_time_entries_task_id; Type: INDEX; Schema: projects; Owner: postgres
--

CREATE INDEX idx_time_entries_task_id ON projects.time_entries USING btree (task_id);


--
-- Name: idx_qeg_purchase_order_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_qeg_purchase_order_id ON sales.quotation_external_groups USING btree (purchase_order_id) WHERE (purchase_order_id IS NOT NULL);


--
-- Name: idx_qeg_quotation_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_qeg_quotation_id ON sales.quotation_external_groups USING btree (quotation_id);


--
-- Name: idx_qep_group_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_qep_group_id ON sales.quotation_external_parts USING btree (group_id);


--
-- Name: idx_quotations_revised_from_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_quotations_revised_from_id ON sales.quotations USING btree (revised_from_id) WHERE (revised_from_id IS NOT NULL);


--
-- Name: idx_sales_invoice_lines_invoice_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoice_lines_invoice_id ON sales.invoice_lines USING btree (invoice_id);


--
-- Name: idx_sales_invoices_client_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoices_client_id ON sales.invoices USING btree (client_id);


--
-- Name: idx_sales_invoices_number; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE UNIQUE INDEX idx_sales_invoices_number ON sales.invoices USING btree (number);


--
-- Name: idx_sales_invoices_recurring_template_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoices_recurring_template_id ON sales.invoices USING btree (recurring_template_id);


--
-- Name: idx_sales_invoices_status; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoices_status ON sales.invoices USING btree (status);


--
-- Name: idx_sales_payments_invoice_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_payments_invoice_id ON sales.payments USING btree (invoice_id);


--
-- Name: idx_sales_payments_one_reversal_per_original; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE UNIQUE INDEX idx_sales_payments_one_reversal_per_original ON sales.payments USING btree (reverses_payment_id) WHERE (reverses_payment_id IS NOT NULL);


--
-- Name: idx_sales_payments_reverses_payment_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_payments_reverses_payment_id ON sales.payments USING btree (reverses_payment_id);


--
-- Name: idx_sales_quotation_lines_external_group_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotation_lines_external_group_id ON sales.quotation_lines USING btree (external_group_id) WHERE (external_group_id IS NOT NULL);


--
-- Name: idx_sales_quotation_lines_item_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotation_lines_item_id ON sales.quotation_lines USING btree (item_id) WHERE (item_id IS NOT NULL);


--
-- Name: idx_sales_quotation_lines_line_type; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotation_lines_line_type ON sales.quotation_lines USING btree (line_type);


--
-- Name: idx_sales_quotation_lines_quotation_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotation_lines_quotation_id ON sales.quotation_lines USING btree (quotation_id);


--
-- Name: idx_sales_quotations_accepted_at; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotations_accepted_at ON sales.quotations USING btree (accepted_at) WHERE (accepted_at IS NOT NULL);


--
-- Name: idx_sales_quotations_client_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotations_client_id ON sales.quotations USING btree (client_id);


--
-- Name: idx_sales_quotations_number; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE UNIQUE INDEX idx_sales_quotations_number ON sales.quotations USING btree (number);


--
-- Name: idx_sales_quotations_status; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotations_status ON sales.quotations USING btree (status);


--
-- Name: idx_sales_recurring_template_lines_template_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_recurring_template_lines_template_id ON sales.recurring_invoice_template_lines USING btree (template_id);


--
-- Name: idx_sales_recurring_templates_status; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_recurring_templates_status ON sales.recurring_invoice_templates USING btree (status);


--
-- Name: idx_audit_logs_entity_created; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_audit_logs_entity_created ON core.audit_logs USING btree (entity_type, entity_id, created_at DESC) WHERE (entity_id IS NOT NULL);


--
-- Name: idx_pending_receipts_active; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_pending_receipts_active ON inventory.pending_receipts USING btree (created_at DESC) WHERE (status IN ('pending'::inventory.pending_receipt_status, 'partially_received'::inventory.pending_receipt_status));


--
-- Name: idx_procurement_po_open; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_po_open ON procurement.purchase_orders USING btree (supplier_id, order_date) WHERE (status NOT IN ('received'::procurement.po_status, 'cancelled'::procurement.po_status));


--
-- Name: idx_procurement_po_lines_item_id; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_po_lines_item_id ON procurement.purchase_order_lines USING btree (item_id);


--
-- Name: idx_procurement_po_project_id; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_po_project_id ON procurement.purchase_orders USING btree (project_id) WHERE (project_id IS NOT NULL);


--
-- Name: idx_procurement_rfq_lines_item_id; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_rfq_lines_item_id ON procurement.quote_request_lines USING btree (item_id);


--
-- Name: idx_procurement_rfq_project_id; Type: INDEX; Schema: procurement; Owner: postgres
--

CREATE INDEX idx_procurement_rfq_project_id ON procurement.quote_requests USING btree (project_id) WHERE (project_id IS NOT NULL);


--
-- Name: idx_sales_invoices_unpaid; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoices_unpaid ON sales.invoices USING btree (client_id, due_date) WHERE (status NOT IN ('paid'::sales.invoice_status, 'cancelled'::sales.invoice_status));


--
-- Name: idx_sales_invoices_project_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoices_project_id ON sales.invoices USING btree (project_id) WHERE (project_id IS NOT NULL);


--
-- Name: idx_sales_invoices_scheduled_job_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoices_scheduled_job_id ON sales.invoices USING btree (scheduled_job_id) WHERE (scheduled_job_id IS NOT NULL);


--
-- Name: idx_sales_invoice_lines_item_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_invoice_lines_item_id ON sales.invoice_lines USING btree (item_id) WHERE (item_id IS NOT NULL);


--
-- Name: idx_sales_quotations_project_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotations_project_id ON sales.quotations USING btree (project_id) WHERE (project_id IS NOT NULL);


--
-- Name: idx_sales_quotations_converted_to_invoice_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_quotations_converted_to_invoice_id ON sales.quotations USING btree (converted_to_invoice_id) WHERE (converted_to_invoice_id IS NOT NULL);


--
-- Name: idx_sales_payments_journal_entry_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_payments_journal_entry_id ON sales.payments USING btree (journal_entry_id) WHERE (journal_entry_id IS NOT NULL);


--
-- Name: idx_sales_recurring_templates_client_id; Type: INDEX; Schema: sales; Owner: postgres
--

CREATE INDEX idx_sales_recurring_templates_client_id ON sales.recurring_invoice_templates USING btree (client_id);


--
-- Name: idx_work_orders_active_queue; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_work_orders_active_queue ON operations.work_orders USING btree (assigned_to, priority, created_at) WHERE (status NOT IN ('completed'::operations.work_order_status, 'cancelled'::operations.work_order_status));


--
-- Name: idx_operations_work_orders_assigned_to; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_operations_work_orders_assigned_to ON operations.work_orders USING btree (assigned_to) WHERE (assigned_to IS NOT NULL);


--
-- Name: idx_operations_qc_inspections_work_order_id; Type: INDEX; Schema: operations; Owner: postgres
--

CREATE INDEX idx_operations_qc_inspections_work_order_id ON operations.qc_inspections USING btree (work_order_id);


--
-- Name: idx_leave_requests_pending; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_leave_requests_pending ON hr.leave_requests USING btree (employee_id, start_date) WHERE (status = 'pending'::hr.leave_status);


--
-- Name: idx_expense_claims_pending; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_expense_claims_pending ON hr.expense_claims USING btree (submitter_id, date) WHERE (status IN ('submitted'::hr.expense_claim_status, 'approved'::hr.expense_claim_status));


--
-- Name: idx_accounting_budgets_project_id; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_accounting_budgets_project_id ON accounting.budgets USING btree (project_id) WHERE (project_id IS NOT NULL);


--
-- Name: idx_accounting_accounts_parent_id; Type: INDEX; Schema: accounting; Owner: postgres
--

CREATE INDEX idx_accounting_accounts_parent_id ON accounting.accounts USING btree (parent_id) WHERE (parent_id IS NOT NULL);


--
-- Name: idx_assets_assets_assigned_to; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_assets_assets_assigned_to ON assets.assets USING btree (assigned_to) WHERE (assigned_to IS NOT NULL);


--
-- Name: idx_assets_tool_checkouts_project_id; Type: INDEX; Schema: assets; Owner: postgres
--

CREATE INDEX idx_assets_tool_checkouts_project_id ON assets.tool_checkouts USING btree (project_id) WHERE (project_id IS NOT NULL);


--
-- Name: idx_performance_kpi_goals_project_id; Type: INDEX; Schema: performance; Owner: postgres
--

CREATE INDEX idx_performance_kpi_goals_project_id ON performance.kpi_goals USING btree (project_id) WHERE (project_id IS NOT NULL);


--
-- Name: idx_performance_kpi_goals_assigned_to; Type: INDEX; Schema: performance; Owner: postgres
--

CREATE INDEX idx_performance_kpi_goals_assigned_to ON performance.kpi_goals USING btree (assigned_to) WHERE (assigned_to IS NOT NULL);


--
-- Name: idx_projects_tasks_assignee; Type: INDEX; Schema: projects; Owner: postgres
--

CREATE INDEX idx_projects_tasks_assignee ON projects.tasks USING btree (assignee) WHERE (assignee IS NOT NULL);


--
-- Name: accounts trg_accounts_set_updated_at; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_accounts_set_updated_at BEFORE UPDATE ON accounting.accounts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: budget_categories trg_budget_categories_set_updated_at; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_budget_categories_set_updated_at BEFORE UPDATE ON accounting.budget_categories FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: budgets trg_budgets_set_updated_at; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_budgets_set_updated_at BEFORE UPDATE ON accounting.budgets FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: journal_entries trg_journal_entries_insert_draft; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_journal_entries_insert_draft BEFORE INSERT ON accounting.journal_entries FOR EACH ROW EXECUTE FUNCTION accounting.enforce_journal_entry_insert_draft();


--
-- Name: journal_entries trg_journal_entries_lifecycle; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_journal_entries_lifecycle BEFORE UPDATE ON accounting.journal_entries FOR EACH ROW EXECUTE FUNCTION accounting.enforce_journal_entry_lifecycle();


--
-- Name: journal_entry_lines trg_journal_entry_lines_set_updated_at; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_journal_entry_lines_set_updated_at BEFORE UPDATE ON accounting.journal_entry_lines FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: petty_cash trg_petty_cash_set_updated_at; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_petty_cash_set_updated_at BEFORE UPDATE ON accounting.petty_cash FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: journal_entries trg_protect_entry_delete; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_protect_entry_delete BEFORE DELETE ON accounting.journal_entries FOR EACH ROW EXECUTE FUNCTION accounting.protect_entry_delete();


--
-- Name: journal_entry_lines trg_protect_posted_lines; Type: TRIGGER; Schema: accounting; Owner: postgres
--

CREATE TRIGGER trg_protect_posted_lines BEFORE INSERT OR DELETE OR UPDATE ON accounting.journal_entry_lines FOR EACH ROW EXECUTE FUNCTION accounting.protect_posted_lines();


--
-- Name: assets trg_assets_set_updated_at; Type: TRIGGER; Schema: assets; Owner: postgres
--

CREATE TRIGGER trg_assets_set_updated_at BEFORE UPDATE ON assets.assets FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: tool_checkouts trg_guard_tool_checkout; Type: TRIGGER; Schema: assets; Owner: postgres
--

CREATE TRIGGER trg_guard_tool_checkout BEFORE INSERT ON assets.tool_checkouts FOR EACH ROW EXECUTE FUNCTION assets.guard_tool_checkout();


--
-- Name: tool_checkouts trg_sync_tool_status_on_checkout; Type: TRIGGER; Schema: assets; Owner: postgres
--

CREATE TRIGGER trg_sync_tool_status_on_checkout AFTER INSERT ON assets.tool_checkouts FOR EACH ROW EXECUTE FUNCTION assets.sync_tool_status_on_checkout();


--
-- Name: tool_checkouts trg_sync_tool_status_on_return; Type: TRIGGER; Schema: assets; Owner: postgres
--

CREATE TRIGGER trg_sync_tool_status_on_return AFTER UPDATE ON assets.tool_checkouts FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION assets.sync_tool_status_on_return();


--
-- Name: tool_checkouts trg_tool_checkouts_set_updated_at; Type: TRIGGER; Schema: assets; Owner: postgres
--

CREATE TRIGGER trg_tool_checkouts_set_updated_at BEFORE UPDATE ON assets.tool_checkouts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: tool_maintenance trg_tool_maintenance_set_updated_at; Type: TRIGGER; Schema: assets; Owner: postgres
--

CREATE TRIGGER trg_tool_maintenance_set_updated_at BEFORE UPDATE ON assets.tool_maintenance FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: tools trg_tools_set_updated_at; Type: TRIGGER; Schema: assets; Owner: postgres
--

CREATE TRIGGER trg_tools_set_updated_at BEFORE UPDATE ON assets.tools FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: workflow_rules trg_workflow_rules_set_updated_at; Type: TRIGGER; Schema: automation; Owner: postgres
--

CREATE TRIGGER trg_workflow_rules_set_updated_at BEFORE UPDATE ON automation.workflow_rules FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: employees trg_employees_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_employees_set_updated_at BEFORE UPDATE ON core.employees FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: modules trg_modules_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_modules_set_updated_at BEFORE UPDATE ON core.modules FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: notification_preferences trg_notification_prefs_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_notification_prefs_set_updated_at BEFORE UPDATE ON core.notification_preferences FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: notifications trg_notifications_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_notifications_set_updated_at BEFORE UPDATE ON core.notifications FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: organization trg_organization_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_organization_set_updated_at BEFORE UPDATE ON core.organization FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: permissions trg_permissions_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_permissions_set_updated_at BEFORE UPDATE ON core.permissions FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: roles trg_prevent_role_delete; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_prevent_role_delete BEFORE DELETE ON core.roles FOR EACH ROW EXECUTE FUNCTION core.prevent_role_delete();


--
-- Name: reminders trg_reminders_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_reminders_set_updated_at BEFORE UPDATE ON core.reminders FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: roles trg_roles_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_roles_set_updated_at BEFORE UPDATE ON core.roles FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: user_accounts trg_user_accounts_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_user_accounts_set_updated_at BEFORE UPDATE ON core.user_accounts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: user_invites trg_user_invites_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_user_invites_set_updated_at BEFORE UPDATE ON core.user_invites FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: user_profiles trg_user_profiles_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_user_profiles_set_updated_at BEFORE UPDATE ON core.user_profiles FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: users trg_users_set_updated_at; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_users_set_updated_at BEFORE UPDATE ON core.users FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: roles trg_validate_role_department_change; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_validate_role_department_change BEFORE UPDATE OF department_id, is_system_role ON core.roles FOR EACH ROW EXECUTE FUNCTION core.validate_department_role_changes();


--
-- Name: roles trg_validate_role_department_required; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_validate_role_department_required BEFORE INSERT OR UPDATE OF is_system_role, department_id ON core.roles FOR EACH ROW EXECUTE FUNCTION core.validate_role_department_required();


--
-- Name: users trg_validate_user_department_change; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_validate_user_department_change BEFORE UPDATE OF department_id ON core.users FOR EACH ROW EXECUTE FUNCTION core.validate_department_role_changes();


--
-- Name: user_roles trg_validate_user_role_department; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_validate_user_role_department BEFORE INSERT OR UPDATE ON core.user_roles FOR EACH ROW EXECUTE FUNCTION core.validate_user_role_department();


--
-- Name: clients trg_crm_clients_set_updated_at; Type: TRIGGER; Schema: crm; Owner: postgres
--

CREATE TRIGGER trg_crm_clients_set_updated_at BEFORE UPDATE ON crm.clients FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: contacts trg_crm_contacts_set_updated_at; Type: TRIGGER; Schema: crm; Owner: postgres
--

CREATE TRIGGER trg_crm_contacts_set_updated_at BEFORE UPDATE ON crm.contacts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: interactions trg_crm_interactions_recompute_client_dates; Type: TRIGGER; Schema: crm; Owner: postgres
--

CREATE TRIGGER trg_crm_interactions_recompute_client_dates AFTER INSERT OR DELETE OR UPDATE ON crm.interactions FOR EACH ROW EXECUTE FUNCTION crm.interactions_after_change();


--
-- Name: interactions trg_crm_interactions_set_updated_at; Type: TRIGGER; Schema: crm; Owner: postgres
--

CREATE TRIGGER trg_crm_interactions_set_updated_at BEFORE UPDATE ON crm.interactions FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: doc_templates trg_doc_templates_set_updated_at; Type: TRIGGER; Schema: documents; Owner: postgres
--

CREATE TRIGGER trg_doc_templates_set_updated_at BEFORE UPDATE ON documents.doc_templates FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: generated_docs trg_generated_docs_set_updated_at; Type: TRIGGER; Schema: documents; Owner: postgres
--

CREATE TRIGGER trg_generated_docs_set_updated_at BEFORE UPDATE ON documents.generated_docs FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: shared_documents trg_shared_documents_set_updated_at; Type: TRIGGER; Schema: documents; Owner: postgres
--

CREATE TRIGGER trg_shared_documents_set_updated_at BEFORE UPDATE ON documents.shared_documents FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: vehicle_logs trg_vehicle_logs_set_updated_at; Type: TRIGGER; Schema: fleet; Owner: postgres
--

CREATE TRIGGER trg_vehicle_logs_set_updated_at BEFORE UPDATE ON fleet.vehicle_logs FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: vehicles trg_vehicles_set_updated_at; Type: TRIGGER; Schema: fleet; Owner: postgres
--

CREATE TRIGGER trg_vehicles_set_updated_at BEFORE UPDATE ON fleet.vehicles FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: leave_balance_adjustments trg_apply_leave_balance_adjustment; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_apply_leave_balance_adjustment AFTER INSERT ON hr.leave_balance_adjustments FOR EACH ROW EXECUTE FUNCTION hr.apply_leave_balance_adjustment();


--
-- Name: attendance_photo_uploads trg_attendance_photo_uploads_immutable; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_attendance_photo_uploads_immutable BEFORE UPDATE ON hr.attendance_photo_uploads FOR EACH ROW EXECUTE FUNCTION hr.protect_attendance_photo_upload_identity();


--
-- Name: attendance_records trg_attendance_records_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_attendance_records_set_updated_at BEFORE UPDATE ON hr.attendance_records FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: attendance_windows trg_attendance_windows_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_attendance_windows_set_updated_at BEFORE UPDATE ON hr.attendance_windows FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: certifications trg_certifications_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_certifications_set_updated_at BEFORE UPDATE ON hr.certifications FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: clock_attendance trg_clock_attendance_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_clock_attendance_append_only BEFORE DELETE OR UPDATE ON hr.clock_attendance FOR EACH ROW EXECUTE FUNCTION hr.reject_clock_attendance_mutation();


--
-- Name: clock_attendance trg_clock_attendance_sync_daily_record; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_clock_attendance_sync_daily_record AFTER INSERT ON hr.clock_attendance FOR EACH ROW EXECUTE FUNCTION hr.clock_attendance_sync_daily_record();


--
-- Name: company_holidays trg_company_holidays_no_delete; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_company_holidays_no_delete BEFORE DELETE ON hr.company_holidays FOR EACH ROW EXECUTE FUNCTION hr.reject_company_holiday_delete();


--
-- Name: company_working_schedule_days trg_company_schedule_days_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_company_schedule_days_append_only BEFORE DELETE OR UPDATE ON hr.company_working_schedule_days FOR EACH ROW EXECUTE FUNCTION hr.reject_company_schedule_days_mutation();


--
-- Name: company_working_schedules trg_company_working_schedules_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_company_working_schedules_append_only BEFORE DELETE OR UPDATE ON hr.company_working_schedules FOR EACH ROW EXECUTE FUNCTION hr.reject_company_schedule_mutation();


--
-- Name: compensation trg_compensation_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_compensation_append_only BEFORE DELETE OR UPDATE ON hr.compensation FOR EACH ROW EXECUTE FUNCTION hr.reject_compensation_mutation();


--
-- Name: device_scans trg_device_scans_leave_overtime_insert; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_device_scans_leave_overtime_insert BEFORE INSERT ON hr.device_scans FOR EACH ROW EXECUTE FUNCTION hr.device_scans_set_leave_overtime();


--
-- Name: device_scans trg_device_scans_leave_overtime_update; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_device_scans_leave_overtime_update BEFORE UPDATE ON hr.device_scans FOR EACH ROW WHEN (((new.window_code IS DISTINCT FROM old.window_code) OR (new.scanned_at IS DISTINCT FROM old.scanned_at))) EXECUTE FUNCTION hr.device_scans_set_leave_overtime();


--
-- Name: expense_claim_items trg_expense_claim_items_recompute; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_expense_claim_items_recompute AFTER INSERT OR DELETE OR UPDATE ON hr.expense_claim_items FOR EACH ROW EXECUTE FUNCTION hr.expense_claim_items_after_change();


--
-- Name: expense_claim_items trg_expense_claim_items_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_expense_claim_items_set_updated_at BEFORE UPDATE ON hr.expense_claim_items FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: expense_claims trg_expense_claims_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_expense_claims_set_updated_at BEFORE UPDATE ON hr.expense_claims FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: payroll_records trg_guard_payroll_finalization; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_guard_payroll_finalization BEFORE UPDATE ON hr.payroll_records FOR EACH ROW EXECUTE FUNCTION hr.guard_payroll_finalization();


--
-- Name: leave_balance_adjustments trg_leave_balance_adjustments_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_leave_balance_adjustments_append_only BEFORE DELETE OR UPDATE ON hr.leave_balance_adjustments FOR EACH ROW EXECUTE FUNCTION hr.reject_leave_balance_adjustment_mutation();


--
-- Name: leave_balance_adjustments trg_leave_balance_adjustments_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_leave_balance_adjustments_set_updated_at BEFORE UPDATE ON hr.leave_balance_adjustments FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: leave_balances trg_leave_balances_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_leave_balances_set_updated_at BEFORE UPDATE ON hr.leave_balances FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: leave_requests trg_leave_requests_apply_balance; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_leave_requests_apply_balance AFTER UPDATE ON hr.leave_requests FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION hr.leave_requests_apply_balance();


--
-- Name: leave_requests trg_leave_requests_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_leave_requests_set_updated_at BEFORE UPDATE ON hr.leave_requests FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: payroll_components trg_payroll_components_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_payroll_components_set_updated_at BEFORE UPDATE ON hr.payroll_components FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: payroll_periods trg_payroll_periods_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_payroll_periods_set_updated_at BEFORE UPDATE ON hr.payroll_periods FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: payroll_policy_settings trg_payroll_policy_settings_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_payroll_policy_settings_append_only BEFORE DELETE OR UPDATE ON hr.payroll_policy_settings FOR EACH ROW EXECUTE FUNCTION hr.reject_payroll_policy_mutation();


--
-- Name: payroll_records trg_payroll_records_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_payroll_records_set_updated_at BEFORE UPDATE ON hr.payroll_records FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: training_participants trg_training_participants_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_training_participants_set_updated_at BEFORE UPDATE ON hr.training_participants FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: training_records trg_training_records_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_training_records_set_updated_at BEFORE UPDATE ON hr.training_records FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: work_progress_updates trg_work_progress_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_work_progress_append_only BEFORE DELETE OR UPDATE ON hr.work_progress_updates FOR EACH ROW EXECUTE FUNCTION hr.reject_work_progress_mutation();


--
-- Name: work_sessions trg_work_sessions_recompute_wo_status; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_work_sessions_recompute_wo_status AFTER UPDATE ON hr.work_sessions FOR EACH ROW EXECUTE FUNCTION operations.trg_work_sessions_recompute_wo_status();


--
-- Name: work_sessions trg_work_sessions_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_work_sessions_set_updated_at BEFORE UPDATE ON hr.work_sessions FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: working_schedules trg_working_schedule_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_working_schedule_append_only BEFORE DELETE OR UPDATE ON hr.working_schedules FOR EACH ROW EXECUTE FUNCTION hr.reject_working_schedule_mutation();


--
-- Name: borrow_lines trg_borrow_lines_apply_fifo; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_borrow_lines_apply_fifo BEFORE INSERT ON inventory.borrow_lines FOR EACH ROW EXECUTE FUNCTION inventory.borrow_lines_apply_fifo();


--
-- Name: borrow_lines trg_borrow_lines_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_borrow_lines_set_updated_at BEFORE UPDATE ON inventory.borrow_lines FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: borrow_lines trg_borrow_lines_stock_out; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_borrow_lines_stock_out AFTER INSERT ON inventory.borrow_lines FOR EACH ROW EXECUTE FUNCTION inventory.borrow_lines_stock_out();


--
-- Name: borrow_records trg_borrow_records_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_borrow_records_set_updated_at BEFORE UPDATE ON inventory.borrow_records FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: borrow_returns trg_borrow_returns_after_insert; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_borrow_returns_after_insert AFTER INSERT ON inventory.borrow_returns FOR EACH ROW EXECUTE FUNCTION inventory.borrow_returns_after_insert();


--
-- Name: borrow_returns trg_borrow_returns_append_only; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_borrow_returns_append_only BEFORE DELETE OR UPDATE ON inventory.borrow_returns FOR EACH ROW EXECUTE FUNCTION inventory.reject_borrow_return_mutation();


--
-- Name: brands trg_brands_touch_dependent_items; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_brands_touch_dependent_items AFTER UPDATE ON inventory.brands FOR EACH ROW EXECUTE FUNCTION inventory.brands_touch_dependent_items();


--
-- Name: companies trg_companies_touch_dependent_items; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_companies_touch_dependent_items AFTER UPDATE ON inventory.companies FOR EACH ROW EXECUTE FUNCTION inventory.companies_touch_dependent_items();


--
-- Name: purchase_receipts trg_guard_purchase_receipt_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_purchase_receipt_lifecycle BEFORE UPDATE ON inventory.purchase_receipts FOR EACH ROW WHEN (((new.status IS DISTINCT FROM old.status) OR (new.* IS DISTINCT FROM old.*))) EXECUTE FUNCTION inventory.guard_purchase_receipt_lifecycle();


--
-- Name: purchase_receipt_lines trg_guard_purchase_receipt_line_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_purchase_receipt_line_mutation BEFORE INSERT OR DELETE OR UPDATE ON inventory.purchase_receipt_lines FOR EACH ROW EXECUTE FUNCTION inventory.guard_purchase_receipt_line_mutation();


--
-- Name: requisition_lines trg_guard_requisition_line_issuance; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_requisition_line_issuance BEFORE DELETE OR UPDATE ON inventory.requisition_lines FOR EACH ROW EXECUTE FUNCTION inventory.guard_requisition_line_issuance();


--
-- Name: stock_adjustments trg_guard_stock_adjustment_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_adjustment_lifecycle BEFORE DELETE OR UPDATE ON inventory.stock_adjustments FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_adjustment_lifecycle();


--
-- Name: stock_adjustment_lines trg_guard_stock_adjustment_line_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_adjustment_line_mutation BEFORE INSERT OR DELETE OR UPDATE ON inventory.stock_adjustment_lines FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_adjustment_line_mutation();


--
-- Name: stock_counts trg_guard_stock_count_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_count_lifecycle BEFORE DELETE OR UPDATE ON inventory.stock_counts FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_count_lifecycle();


--
-- Name: stock_count_lines trg_guard_stock_count_line; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_count_line BEFORE INSERT OR DELETE OR UPDATE ON inventory.stock_count_lines FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_count_line();


--
-- Name: stock_disposals trg_guard_stock_disposal_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_disposal_lifecycle BEFORE DELETE OR UPDATE ON inventory.stock_disposals FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_disposal_lifecycle();


--
-- Name: stock_disposal_lines trg_guard_stock_disposal_line_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_disposal_line_mutation BEFORE INSERT OR DELETE OR UPDATE ON inventory.stock_disposal_lines FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_disposal_line_mutation();


--
-- Name: stock_reservations trg_guard_stock_reservation_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_reservation_lifecycle BEFORE UPDATE ON inventory.stock_reservations FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.guard_stock_reservation_lifecycle();


--
-- Name: stock_transfers trg_guard_stock_transfer_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_transfer_lifecycle BEFORE UPDATE ON inventory.stock_transfers FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.guard_stock_transfer_lifecycle();


--
-- Name: stock_transfer_lines trg_guard_stock_transfer_line_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_stock_transfer_line_mutation BEFORE INSERT OR DELETE OR UPDATE ON inventory.stock_transfer_lines FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_transfer_line_mutation();


--
-- Name: supplier_returns trg_guard_supplier_return_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_supplier_return_lifecycle BEFORE DELETE OR UPDATE ON inventory.supplier_returns FOR EACH ROW EXECUTE FUNCTION inventory.guard_supplier_return_lifecycle();


--
-- Name: supplier_return_lines trg_guard_supplier_return_line; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_guard_supplier_return_line BEFORE INSERT OR DELETE OR UPDATE ON inventory.supplier_return_lines FOR EACH ROW EXECUTE FUNCTION inventory.guard_supplier_return_line();


--
-- Name: item_units trg_inventory_item_units_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_inventory_item_units_set_updated_at BEFORE UPDATE ON inventory.item_units FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: items trg_inventory_items_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_inventory_items_set_updated_at BEFORE UPDATE ON inventory.items FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: stock_ledger trg_inventory_stock_ledger_resolve_location; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_inventory_stock_ledger_resolve_location BEFORE INSERT ON inventory.stock_ledger FOR EACH ROW EXECUTE FUNCTION inventory.stock_ledger_resolve_location();


--
-- Name: stock_ledger trg_inventory_stock_ledger_sync_balance; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_inventory_stock_ledger_sync_balance AFTER INSERT ON inventory.stock_ledger FOR EACH ROW EXECUTE FUNCTION inventory.sync_stock_balance();


--
-- Name: warehouses trg_inventory_warehouses_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_inventory_warehouses_set_updated_at BEFORE UPDATE ON inventory.warehouses FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: item_categories trg_item_categories_touch_dependent_items; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_item_categories_touch_dependent_items AFTER UPDATE ON inventory.item_categories FOR EACH ROW EXECUTE FUNCTION inventory.item_categories_touch_dependent_items();


--
-- Name: items trg_items_set_barcode; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_items_set_barcode BEFORE INSERT OR UPDATE ON inventory.items FOR EACH ROW EXECUTE FUNCTION inventory.items_set_barcode();


--
-- Name: pending_receipt_lines trg_pending_receipt_lines_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_pending_receipt_lines_set_updated_at BEFORE UPDATE ON inventory.pending_receipt_lines FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: pending_receipts trg_pending_receipts_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_pending_receipts_set_updated_at BEFORE UPDATE ON inventory.pending_receipts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: purchase_receipts trg_purchase_receipt_post_stock; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_purchase_receipt_post_stock AFTER UPDATE ON inventory.purchase_receipts FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.purchase_receipt_post_stock();


--
-- Name: purchase_receipts trg_purchase_receipts_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_purchase_receipts_set_updated_at BEFORE UPDATE ON inventory.purchase_receipts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: requisition_lines trg_requisition_lines_apply_fifo; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisition_lines_apply_fifo BEFORE INSERT ON inventory.requisition_lines FOR EACH ROW EXECUTE FUNCTION inventory.requisition_lines_apply_fifo();


--
-- Name: requisition_lines trg_requisition_lines_issue_stock_movement; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisition_lines_issue_stock_movement AFTER UPDATE ON inventory.requisition_lines FOR EACH ROW WHEN ((new.quantity_issued IS DISTINCT FROM old.quantity_issued)) EXECUTE FUNCTION inventory.requisition_lines_issue_stock_movement();


--
-- Name: requisition_lines trg_requisition_lines_return_stock_movement; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisition_lines_return_stock_movement AFTER UPDATE ON inventory.requisition_lines FOR EACH ROW WHEN ((new.quantity_returned IS DISTINCT FROM old.quantity_returned)) EXECUTE FUNCTION inventory.requisition_lines_return_stock_movement();


--
-- Name: requisition_lines trg_requisition_lines_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisition_lines_set_updated_at BEFORE UPDATE ON inventory.requisition_lines FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: requisitions trg_requisitions_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisitions_set_updated_at BEFORE UPDATE ON inventory.requisitions FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: stock_adjustments trg_stock_adjustment_post_stock; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_adjustment_post_stock AFTER UPDATE ON inventory.stock_adjustments FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.stock_adjustment_post_stock();


--
-- Name: stock_counts trg_stock_count_after_status_change; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_count_after_status_change AFTER UPDATE ON inventory.stock_counts FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.stock_count_after_status_change();


--
-- Name: stock_count_lines trg_stock_count_lines_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_count_lines_set_updated_at BEFORE UPDATE ON inventory.stock_count_lines FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: stock_counts trg_stock_counts_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_counts_set_updated_at BEFORE UPDATE ON inventory.stock_counts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: stock_disposals trg_stock_disposal_post_stock; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_disposal_post_stock AFTER UPDATE ON inventory.stock_disposals FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.stock_disposal_post_stock();


--
-- Name: stock_disposals trg_stock_disposals_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_disposals_set_updated_at BEFORE UPDATE ON inventory.stock_disposals FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: stock_ledger trg_stock_ledger_append_only; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_ledger_append_only BEFORE DELETE OR UPDATE ON inventory.stock_ledger FOR EACH ROW EXECUTE FUNCTION inventory.reject_stock_movement_mutation();


--
-- Name: stock_reservations trg_stock_reservation_hold; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_reservation_hold AFTER INSERT ON inventory.stock_reservations FOR EACH ROW EXECUTE FUNCTION inventory.stock_reservation_hold();


--
-- Name: stock_reservations trg_stock_reservation_release; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_reservation_release AFTER UPDATE ON inventory.stock_reservations FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.stock_reservation_release();


--
-- Name: stock_reservations trg_stock_reservations_apply_fifo; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_reservations_apply_fifo BEFORE INSERT ON inventory.stock_reservations FOR EACH ROW EXECUTE FUNCTION inventory.stock_reservations_apply_fifo();


--
-- Name: stock_reservations trg_stock_reservations_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_reservations_set_updated_at BEFORE UPDATE ON inventory.stock_reservations FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: stock_transfer_lines trg_stock_transfer_lines_apply_fifo; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_transfer_lines_apply_fifo BEFORE INSERT ON inventory.stock_transfer_lines FOR EACH ROW EXECUTE FUNCTION inventory.stock_transfer_lines_apply_fifo();


--
-- Name: stock_transfers trg_stock_transfer_post_stock; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_transfer_post_stock AFTER UPDATE ON inventory.stock_transfers FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.stock_transfer_post_stock();


--
-- Name: stock_transfers trg_stock_transfers_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_transfers_set_updated_at BEFORE UPDATE ON inventory.stock_transfers FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: supplier_returns trg_supplier_return_post_stock; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_supplier_return_post_stock AFTER UPDATE ON inventory.supplier_returns FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.supplier_return_post_stock();


--
-- Name: supplier_returns trg_supplier_returns_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_supplier_returns_set_updated_at BEFORE UPDATE ON inventory.supplier_returns FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: purchase_receipt_lines trg_validate_purchase_receipt_line; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_validate_purchase_receipt_line BEFORE INSERT OR UPDATE ON inventory.purchase_receipt_lines FOR EACH ROW EXECUTE FUNCTION inventory.validate_purchase_receipt_line();


--
-- Name: warehouses trg_warehouses_create_default_location; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_warehouses_create_default_location AFTER INSERT ON inventory.warehouses FOR EACH ROW EXECUTE FUNCTION inventory.warehouses_create_default_location();


--
-- Name: contracts trg_contracts_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_contracts_set_updated_at BEFORE UPDATE ON operations.contracts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: job_part_usages trg_job_part_usages_after_insert; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_part_usages_after_insert AFTER INSERT ON operations.job_part_usages FOR EACH ROW EXECUTE FUNCTION operations.job_part_usages_after_insert();


--
-- Name: job_part_usages trg_job_part_usages_append_only; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_part_usages_append_only BEFORE DELETE OR UPDATE ON operations.job_part_usages FOR EACH ROW EXECUTE FUNCTION operations.reject_job_part_usage_mutation();


--
-- Name: job_parts trg_job_parts_guard_session_report_lock; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_parts_guard_session_report_lock BEFORE INSERT OR UPDATE ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION operations.guard_job_part_session_report_lock();


--
-- Name: job_parts trg_job_parts_insert_status; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_parts_insert_status BEFORE INSERT ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION operations.enforce_job_part_insert_status();


--
-- Name: job_parts trg_job_parts_recompute_report_totals; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_parts_recompute_report_totals AFTER INSERT OR DELETE OR UPDATE ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION operations.job_parts_after_change();


--
-- Name: job_parts trg_job_parts_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_parts_set_updated_at BEFORE UPDATE ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: job_parts trg_job_parts_status_transition; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_parts_status_transition BEFORE UPDATE ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION operations.enforce_job_part_status_transition();


--
-- Name: job_parts trg_job_parts_apply_fifo; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_parts_apply_fifo BEFORE INSERT OR UPDATE OF quantity_issued ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION operations.job_parts_apply_fifo();


--
-- Name: job_parts trg_job_parts_stock_movement; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_job_parts_stock_movement AFTER UPDATE ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION operations.job_parts_stock_movement();


--
-- Name: maintenance_schedules trg_maintenance_schedules_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_maintenance_schedules_set_updated_at BEFORE UPDATE ON operations.maintenance_schedules FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: job_parts trg_protect_job_part_delete; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_protect_job_part_delete BEFORE DELETE ON operations.job_parts FOR EACH ROW EXECUTE FUNCTION operations.protect_job_part_delete();


--
-- Name: qc_checklist_items trg_qc_checklist_items_recompute; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_qc_checklist_items_recompute AFTER INSERT OR DELETE OR UPDATE ON operations.qc_checklist_items FOR EACH ROW EXECUTE FUNCTION operations.qc_checklist_items_after_change();


--
-- Name: qc_checklist_items trg_qc_checklist_items_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_qc_checklist_items_set_updated_at BEFORE UPDATE ON operations.qc_checklist_items FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: qc_inspections trg_qc_inspections_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_qc_inspections_set_updated_at BEFORE UPDATE ON operations.qc_inspections FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: safety_corrective_actions trg_safety_corrective_actions_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_safety_corrective_actions_set_updated_at BEFORE UPDATE ON operations.safety_corrective_actions FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: safety_incidents trg_safety_incidents_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_safety_incidents_set_updated_at BEFORE UPDATE ON operations.safety_incidents FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: scheduled_jobs trg_scheduled_jobs_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_scheduled_jobs_set_updated_at BEFORE UPDATE ON operations.scheduled_jobs FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: technician_reports trg_technician_reports_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_technician_reports_set_updated_at BEFORE UPDATE ON operations.technician_reports FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: work_orders trg_work_orders_guard_schedule; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_work_orders_guard_schedule BEFORE INSERT OR UPDATE ON operations.work_orders FOR EACH ROW EXECUTE FUNCTION operations.guard_work_order_schedule();


--
-- Name: work_orders trg_work_orders_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_work_orders_set_updated_at BEFORE UPDATE ON operations.work_orders FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: kpi_goals trg_kpi_goals_set_updated_at; Type: TRIGGER; Schema: performance; Owner: postgres
--

CREATE TRIGGER trg_kpi_goals_set_updated_at BEFORE UPDATE ON performance.kpi_goals FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: client_access_tokens trg_portal_tokens_set_updated_at; Type: TRIGGER; Schema: portal; Owner: postgres
--

CREATE TRIGGER trg_portal_tokens_set_updated_at BEFORE UPDATE ON portal.client_access_tokens FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: purchase_order_lines trg_guard_po_line_receiving; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_guard_po_line_receiving BEFORE DELETE OR UPDATE ON procurement.purchase_order_lines FOR EACH ROW EXECUTE FUNCTION procurement.guard_po_line_receiving();


--
-- Name: purchase_order_lines trg_po_lines_recompute_subtotal; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_po_lines_recompute_subtotal AFTER INSERT OR DELETE OR UPDATE ON procurement.purchase_order_lines FOR EACH ROW EXECUTE FUNCTION procurement.purchase_order_lines_after_change();


--
-- Name: purchase_order_lines trg_po_lines_sync_status; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_po_lines_sync_status AFTER INSERT OR DELETE OR UPDATE ON procurement.purchase_order_lines FOR EACH ROW EXECUTE FUNCTION procurement.sync_po_status_from_receiving();


--
-- Name: purchase_orders trg_procurement_purchase_orders_set_updated_at; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_procurement_purchase_orders_set_updated_at BEFORE UPDATE ON procurement.purchase_orders FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: quote_requests trg_procurement_quote_requests_set_updated_at; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_procurement_quote_requests_set_updated_at BEFORE UPDATE ON procurement.quote_requests FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: supplier_quotes trg_procurement_supplier_quotes_set_updated_at; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_procurement_supplier_quotes_set_updated_at BEFORE UPDATE ON procurement.supplier_quotes FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: suppliers trg_procurement_suppliers_set_updated_at; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_procurement_suppliers_set_updated_at BEFORE UPDATE ON procurement.suppliers FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: supplier_quote_lines trg_supplier_quote_lines_recompute; Type: TRIGGER; Schema: procurement; Owner: postgres
--

CREATE TRIGGER trg_supplier_quote_lines_recompute AFTER INSERT OR DELETE OR UPDATE ON procurement.supplier_quote_lines FOR EACH ROW EXECUTE FUNCTION procurement.supplier_quote_lines_after_change();


--
-- Name: projects trg_projects_set_updated_at; Type: TRIGGER; Schema: projects; Owner: postgres
--

CREATE TRIGGER trg_projects_set_updated_at BEFORE UPDATE ON projects.projects FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: tasks trg_tasks_set_updated_at; Type: TRIGGER; Schema: projects; Owner: postgres
--

CREATE TRIGGER trg_tasks_set_updated_at BEFORE UPDATE ON projects.tasks FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: time_entries trg_time_entries_set_updated_at; Type: TRIGGER; Schema: projects; Owner: postgres
--

CREATE TRIGGER trg_time_entries_set_updated_at BEFORE UPDATE ON projects.time_entries FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: invoice_lines trg_invoice_lines_recompute; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_invoice_lines_recompute AFTER INSERT OR DELETE OR UPDATE ON sales.invoice_lines FOR EACH ROW EXECUTE FUNCTION sales.invoice_lines_after_change();


--
-- Name: quotation_external_groups trg_qeg_set_updated_at; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_qeg_set_updated_at BEFORE UPDATE ON sales.quotation_external_groups FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: quotation_external_parts trg_qep_set_updated_at; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_qep_set_updated_at BEFORE UPDATE ON sales.quotation_external_parts FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: quotation_lines trg_quotation_lines_recompute; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_quotation_lines_recompute AFTER INSERT OR DELETE OR UPDATE ON sales.quotation_lines FOR EACH ROW EXECUTE FUNCTION sales.quotation_lines_after_change();


--
-- Name: recurring_invoice_template_lines trg_recurring_template_lines_recompute; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_recurring_template_lines_recompute AFTER INSERT OR DELETE OR UPDATE ON sales.recurring_invoice_template_lines FOR EACH ROW EXECUTE FUNCTION sales.recurring_template_lines_after_change();


--
-- Name: invoice_lines trg_sales_invoice_lines_set_updated_at; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_invoice_lines_set_updated_at BEFORE UPDATE ON sales.invoice_lines FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: invoices trg_sales_invoices_set_updated_at; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_invoices_set_updated_at BEFORE UPDATE ON sales.invoices FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: invoices trg_sales_invoices_sync_recurring_count; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_invoices_sync_recurring_count AFTER INSERT ON sales.invoices FOR EACH ROW EXECUTE FUNCTION sales.sync_recurring_template_generated_count();


--
-- Name: payments trg_sales_payments_append_only; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_payments_append_only BEFORE DELETE OR UPDATE ON sales.payments FOR EACH ROW EXECUTE FUNCTION sales.reject_payment_mutation();


--
-- Name: payments trg_sales_payments_sync_invoice_status; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_payments_sync_invoice_status AFTER INSERT ON sales.payments FOR EACH ROW EXECUTE FUNCTION sales.sync_invoice_status_from_payments();


--
-- Name: payments trg_sales_payments_validate_reversal; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_payments_validate_reversal BEFORE INSERT ON sales.payments FOR EACH ROW EXECUTE FUNCTION sales.validate_payment_reversal();


--
-- Name: quotation_lines trg_sales_quotation_lines_set_updated_at; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_quotation_lines_set_updated_at BEFORE UPDATE ON sales.quotation_lines FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: quotations trg_sales_quotations_compute_totals; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_quotations_compute_totals BEFORE INSERT OR UPDATE OF subtotal, discount_type, discount_value, tax_rate ON sales.quotations FOR EACH ROW EXECUTE FUNCTION sales.quotations_compute_totals();


--
-- Name: quotations trg_sales_quotations_set_updated_at; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_quotations_set_updated_at BEFORE UPDATE ON sales.quotations FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: recurring_invoice_templates trg_sales_recurring_templates_set_updated_at; Type: TRIGGER; Schema: sales; Owner: postgres
--

CREATE TRIGGER trg_sales_recurring_templates_set_updated_at BEFORE UPDATE ON sales.recurring_invoice_templates FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: accounts accounts_created_by_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.accounts
    ADD CONSTRAINT accounts_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: accounts accounts_parent_id_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.accounts
    ADD CONSTRAINT accounts_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES accounting.accounts(id) ON DELETE SET NULL;


--
-- Name: budget_categories budget_categories_account_id_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.budget_categories
    ADD CONSTRAINT budget_categories_account_id_fkey FOREIGN KEY (account_id) REFERENCES accounting.accounts(id) ON DELETE SET NULL;


--
-- Name: budget_categories budget_categories_budget_id_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.budget_categories
    ADD CONSTRAINT budget_categories_budget_id_fkey FOREIGN KEY (budget_id) REFERENCES accounting.budgets(id) ON DELETE CASCADE;


--
-- Name: budgets budgets_created_by_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.budgets
    ADD CONSTRAINT budgets_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: budgets fk_budgets_project; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.budgets
    ADD CONSTRAINT fk_budgets_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: petty_cash fk_petty_cash_project; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.petty_cash
    ADD CONSTRAINT fk_petty_cash_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: journal_entries journal_entries_created_by_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.journal_entries
    ADD CONSTRAINT journal_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: journal_entry_lines journal_entry_lines_account_id_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.journal_entry_lines
    ADD CONSTRAINT journal_entry_lines_account_id_fkey FOREIGN KEY (account_id) REFERENCES accounting.accounts(id) ON DELETE RESTRICT;


--
-- Name: journal_entry_lines journal_entry_lines_journal_entry_id_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.journal_entry_lines
    ADD CONSTRAINT journal_entry_lines_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES accounting.journal_entries(id) ON DELETE CASCADE;


--
-- Name: petty_cash petty_cash_created_by_fkey; Type: FK CONSTRAINT; Schema: accounting; Owner: postgres
--

ALTER TABLE ONLY accounting.petty_cash
    ADD CONSTRAINT petty_cash_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: assets assets_created_by_fkey; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.assets
    ADD CONSTRAINT assets_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: assets fk_assets_assigned_to; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.assets
    ADD CONSTRAINT fk_assets_assigned_to FOREIGN KEY (assigned_to) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: tool_checkouts fk_tool_checkouts_borrower; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_checkouts
    ADD CONSTRAINT fk_tool_checkouts_borrower FOREIGN KEY (borrower_id) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: tool_checkouts fk_tool_checkouts_project; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_checkouts
    ADD CONSTRAINT fk_tool_checkouts_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: tool_maintenance fk_tool_maintenance_performed_by; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_maintenance
    ADD CONSTRAINT fk_tool_maintenance_performed_by FOREIGN KEY (performed_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: tool_checkouts tool_checkouts_issued_by_id_fkey; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_checkouts
    ADD CONSTRAINT tool_checkouts_issued_by_id_fkey FOREIGN KEY (issued_by_id) REFERENCES core.users(id);


--
-- Name: tool_checkouts tool_checkouts_tool_id_fkey; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_checkouts
    ADD CONSTRAINT tool_checkouts_tool_id_fkey FOREIGN KEY (tool_id) REFERENCES assets.tools(id) ON DELETE CASCADE;


--
-- Name: tool_maintenance tool_maintenance_tool_id_fkey; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tool_maintenance
    ADD CONSTRAINT tool_maintenance_tool_id_fkey FOREIGN KEY (tool_id) REFERENCES assets.tools(id) ON DELETE CASCADE;


--
-- Name: tools tools_created_by_fkey; Type: FK CONSTRAINT; Schema: assets; Owner: postgres
--

ALTER TABLE ONLY assets.tools
    ADD CONSTRAINT tools_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: workflow_rules workflow_rules_created_by_fkey; Type: FK CONSTRAINT; Schema: automation; Owner: postgres
--

ALTER TABLE ONLY automation.workflow_rules
    ADD CONSTRAINT workflow_rules_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: activity_log activity_log_actor_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.activity_log
    ADD CONSTRAINT activity_log_actor_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES core.users(id);


--
-- Name: activity_log activity_log_module_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.activity_log
    ADD CONSTRAINT activity_log_module_id_fkey FOREIGN KEY (module_id) REFERENCES core.modules(id);


--
-- Name: audit_logs audit_logs_actor_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.audit_logs
    ADD CONSTRAINT audit_logs_actor_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES core.users(id);


--
-- Name: audit_logs audit_logs_module_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.audit_logs
    ADD CONSTRAINT audit_logs_module_id_fkey FOREIGN KEY (module_id) REFERENCES core.modules(id);


--
-- Name: employees employees_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.employees
    ADD CONSTRAINT employees_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: modules modules_created_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.modules
    ADD CONSTRAINT modules_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: notification_preferences notification_preferences_module_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.notification_preferences
    ADD CONSTRAINT notification_preferences_module_id_fkey FOREIGN KEY (module_id) REFERENCES core.modules(id) ON DELETE CASCADE;


--
-- Name: notification_preferences notification_preferences_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.notification_preferences
    ADD CONSTRAINT notification_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_created_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.notifications
    ADD CONSTRAINT notifications_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: notifications notifications_module_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.notifications
    ADD CONSTRAINT notifications_module_id_fkey FOREIGN KEY (module_id) REFERENCES core.modules(id);


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: organization organization_created_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.organization
    ADD CONSTRAINT organization_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: permissions permissions_created_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.permissions
    ADD CONSTRAINT permissions_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: permissions permissions_module_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.permissions
    ADD CONSTRAINT permissions_module_id_fkey FOREIGN KEY (module_id) REFERENCES core.modules(id) ON DELETE CASCADE;


--
-- Name: reminders reminders_created_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.reminders
    ADD CONSTRAINT reminders_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: reminders reminders_module_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.reminders
    ADD CONSTRAINT reminders_module_id_fkey FOREIGN KEY (module_id) REFERENCES core.modules(id);


--
-- Name: role_permissions role_permissions_permission_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.role_permissions
    ADD CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES core.permissions(id) ON DELETE CASCADE;


--
-- Name: role_permissions role_permissions_role_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.role_permissions
    ADD CONSTRAINT role_permissions_role_id_fkey FOREIGN KEY (role_id) REFERENCES core.roles(id) ON DELETE CASCADE;


--
-- Name: roles roles_created_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.roles
    ADD CONSTRAINT roles_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: roles roles_department_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.roles
    ADD CONSTRAINT roles_department_id_fkey FOREIGN KEY (department_id) REFERENCES core.departments(id) ON DELETE RESTRICT;


--
-- Name: user_accounts user_accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_accounts
    ADD CONSTRAINT user_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: user_department_transfers user_department_transfers_from_department_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_department_transfers
    ADD CONSTRAINT user_department_transfers_from_department_id_fkey FOREIGN KEY (from_department_id) REFERENCES core.departments(id) ON DELETE RESTRICT;


--
-- Name: user_department_transfers user_department_transfers_to_department_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_department_transfers
    ADD CONSTRAINT user_department_transfers_to_department_id_fkey FOREIGN KEY (to_department_id) REFERENCES core.departments(id) ON DELETE RESTRICT;


--
-- Name: user_department_transfers user_department_transfers_transferred_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_department_transfers
    ADD CONSTRAINT user_department_transfers_transferred_by_fkey FOREIGN KEY (transferred_by) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: user_department_transfers user_department_transfers_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_department_transfers
    ADD CONSTRAINT user_department_transfers_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: user_invites user_invites_accepted_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_invites
    ADD CONSTRAINT user_invites_accepted_user_id_fkey FOREIGN KEY (accepted_user_id) REFERENCES core.users(id);


--
-- Name: user_invites user_invites_invited_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_invites
    ADD CONSTRAINT user_invites_invited_by_fkey FOREIGN KEY (invited_by) REFERENCES core.users(id);


--
-- Name: user_invites user_invites_role_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_invites
    ADD CONSTRAINT user_invites_role_id_fkey FOREIGN KEY (role_id) REFERENCES core.roles(id);


--
-- Name: user_profiles user_profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_profiles
    ADD CONSTRAINT user_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_assigned_by_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_roles
    ADD CONSTRAINT user_roles_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES core.users(id);


--
-- Name: user_roles user_roles_role_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_roles
    ADD CONSTRAINT user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES core.roles(id) ON DELETE CASCADE;


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: users users_department_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.users
    ADD CONSTRAINT users_department_id_fkey FOREIGN KEY (department_id) REFERENCES core.departments(id) ON DELETE RESTRICT;


--
-- Name: clients clients_created_by_fkey; Type: FK CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.clients
    ADD CONSTRAINT clients_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: contacts contacts_client_id_fkey; Type: FK CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.contacts
    ADD CONSTRAINT contacts_client_id_fkey FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE CASCADE;


--
-- Name: contacts contacts_created_by_fkey; Type: FK CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.contacts
    ADD CONSTRAINT contacts_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: clients fk_crm_clients_assigned_to; Type: FK CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.clients
    ADD CONSTRAINT fk_crm_clients_assigned_to FOREIGN KEY (assigned_to) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: interactions interactions_client_id_fkey; Type: FK CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.interactions
    ADD CONSTRAINT interactions_client_id_fkey FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE CASCADE;


--
-- Name: interactions interactions_contact_id_fkey; Type: FK CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.interactions
    ADD CONSTRAINT interactions_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES crm.contacts(id) ON DELETE SET NULL;


--
-- Name: interactions interactions_created_by_fkey; Type: FK CONSTRAINT; Schema: crm; Owner: postgres
--

ALTER TABLE ONLY crm.interactions
    ADD CONSTRAINT interactions_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: doc_templates doc_templates_created_by_fkey; Type: FK CONSTRAINT; Schema: documents; Owner: postgres
--

ALTER TABLE ONLY documents.doc_templates
    ADD CONSTRAINT doc_templates_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: generated_docs generated_docs_template_id_fkey; Type: FK CONSTRAINT; Schema: documents; Owner: postgres
--

ALTER TABLE ONLY documents.generated_docs
    ADD CONSTRAINT generated_docs_template_id_fkey FOREIGN KEY (template_id) REFERENCES documents.doc_templates(id) ON DELETE CASCADE;


--
-- Name: shared_documents shared_documents_created_by_fkey; Type: FK CONSTRAINT; Schema: documents; Owner: postgres
--

ALTER TABLE ONLY documents.shared_documents
    ADD CONSTRAINT shared_documents_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: shared_documents shared_documents_last_edited_by_fkey; Type: FK CONSTRAINT; Schema: documents; Owner: postgres
--

ALTER TABLE ONLY documents.shared_documents
    ADD CONSTRAINT shared_documents_last_edited_by_fkey FOREIGN KEY (last_edited_by) REFERENCES core.users(id);


--
-- Name: vehicle_logs fk_vehicle_logs_driver; Type: FK CONSTRAINT; Schema: fleet; Owner: postgres
--

ALTER TABLE ONLY fleet.vehicle_logs
    ADD CONSTRAINT fk_vehicle_logs_driver FOREIGN KEY (driver_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: vehicle_logs vehicle_logs_vehicle_id_fkey; Type: FK CONSTRAINT; Schema: fleet; Owner: postgres
--

ALTER TABLE ONLY fleet.vehicle_logs
    ADD CONSTRAINT vehicle_logs_vehicle_id_fkey FOREIGN KEY (vehicle_id) REFERENCES fleet.vehicles(id) ON DELETE CASCADE;


--
-- Name: vehicles vehicles_assigned_driver_id_fkey; Type: FK CONSTRAINT; Schema: fleet; Owner: postgres
--

ALTER TABLE ONLY fleet.vehicles
    ADD CONSTRAINT vehicles_assigned_driver_id_fkey FOREIGN KEY (assigned_driver_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: vehicles vehicles_created_by_fkey; Type: FK CONSTRAINT; Schema: fleet; Owner: postgres
--

ALTER TABLE ONLY fleet.vehicles
    ADD CONSTRAINT vehicles_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: attendance_records attendance_records_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.attendance_records
    ADD CONSTRAINT attendance_records_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: attendance_records attendance_records_employee_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.attendance_records
    ADD CONSTRAINT attendance_records_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES core.users(id);


--
-- Name: certifications certifications_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.certifications
    ADD CONSTRAINT certifications_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: certifications certifications_member_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.certifications
    ADD CONSTRAINT certifications_member_id_fkey FOREIGN KEY (member_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: clock_attendance clock_attendance_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.clock_attendance
    ADD CONSTRAINT clock_attendance_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: clock_attendance clock_attendance_user_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.clock_attendance
    ADD CONSTRAINT clock_attendance_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: clock_attendance clock_attendance_working_schedule_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.clock_attendance
    ADD CONSTRAINT clock_attendance_working_schedule_id_fkey FOREIGN KEY (working_schedule_id) REFERENCES hr.working_schedules(id) ON DELETE SET NULL;


--
-- Name: company_holidays company_holidays_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_holidays
    ADD CONSTRAINT company_holidays_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: company_working_schedule_days company_working_schedule_days_schedule_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_working_schedule_days
    ADD CONSTRAINT company_working_schedule_days_schedule_id_fkey FOREIGN KEY (schedule_id) REFERENCES hr.company_working_schedules(id) ON DELETE CASCADE;


--
-- Name: company_working_schedules company_working_schedules_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.company_working_schedules
    ADD CONSTRAINT company_working_schedules_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: compensation compensation_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.compensation
    ADD CONSTRAINT compensation_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: compensation compensation_employee_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.compensation
    ADD CONSTRAINT compensation_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: device_scans device_scans_user_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.device_scans
    ADD CONSTRAINT device_scans_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: expense_claim_items expense_claim_items_expense_claim_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.expense_claim_items
    ADD CONSTRAINT expense_claim_items_expense_claim_id_fkey FOREIGN KEY (expense_claim_id) REFERENCES hr.expense_claims(id) ON DELETE CASCADE;


--
-- Name: expense_claims expense_claims_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.expense_claims
    ADD CONSTRAINT expense_claims_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: expense_claims expense_claims_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.expense_claims
    ADD CONSTRAINT expense_claims_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id);


--
-- Name: expense_claims expense_claims_submitter_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.expense_claims
    ADD CONSTRAINT expense_claims_submitter_id_fkey FOREIGN KEY (submitter_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: expense_claims fk_expense_claims_project; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.expense_claims
    ADD CONSTRAINT fk_expense_claims_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: work_assignments fk_work_assignments_scheduled_job; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_assignments
    ADD CONSTRAINT fk_work_assignments_scheduled_job FOREIGN KEY (scheduled_job_id) REFERENCES operations.scheduled_jobs(id) ON DELETE CASCADE;


--
-- Name: work_assignments fk_work_assignments_work_order; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_assignments
    ADD CONSTRAINT fk_work_assignments_work_order FOREIGN KEY (work_order_id) REFERENCES operations.work_orders(id) ON DELETE CASCADE;


--
-- Name: work_progress_updates fk_work_progress_scheduled_job; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_progress_updates
    ADD CONSTRAINT fk_work_progress_scheduled_job FOREIGN KEY (scheduled_job_id) REFERENCES operations.scheduled_jobs(id) ON DELETE SET NULL;


--
-- Name: work_progress_updates fk_work_progress_work_order; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_progress_updates
    ADD CONSTRAINT fk_work_progress_work_order FOREIGN KEY (work_order_id) REFERENCES operations.work_orders(id) ON DELETE SET NULL;


--
-- Name: work_sessions fk_work_sessions_scheduled_job; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_sessions
    ADD CONSTRAINT fk_work_sessions_scheduled_job FOREIGN KEY (scheduled_job_id) REFERENCES operations.scheduled_jobs(id) ON DELETE SET NULL;


--
-- Name: work_sessions fk_work_sessions_work_order; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_sessions
    ADD CONSTRAINT fk_work_sessions_work_order FOREIGN KEY (work_order_id) REFERENCES operations.work_orders(id) ON DELETE SET NULL;


--
-- Name: leave_balance_adjustments leave_balance_adjustments_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_balance_adjustments
    ADD CONSTRAINT leave_balance_adjustments_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: leave_balance_adjustments leave_balance_adjustments_employee_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_balance_adjustments
    ADD CONSTRAINT leave_balance_adjustments_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES core.users(id);


--
-- Name: leave_balance_adjustments leave_balance_adjustments_related_leave_request_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_balance_adjustments
    ADD CONSTRAINT leave_balance_adjustments_related_leave_request_id_fkey FOREIGN KEY (related_leave_request_id) REFERENCES hr.leave_requests(id) ON DELETE SET NULL;


--
-- Name: leave_balances leave_balances_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_balances
    ADD CONSTRAINT leave_balances_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: leave_balances leave_balances_employee_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_balances
    ADD CONSTRAINT leave_balances_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: leave_requests leave_requests_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_requests
    ADD CONSTRAINT leave_requests_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: leave_requests leave_requests_employee_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_requests
    ADD CONSTRAINT leave_requests_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: leave_requests leave_requests_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.leave_requests
    ADD CONSTRAINT leave_requests_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id);


--
-- Name: payroll_calculation_snapshots payroll_calculation_snapshots_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_calculation_snapshots
    ADD CONSTRAINT payroll_calculation_snapshots_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: payroll_calculation_snapshots payroll_calculation_snapshots_payroll_record_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_calculation_snapshots
    ADD CONSTRAINT payroll_calculation_snapshots_payroll_record_id_fkey FOREIGN KEY (payroll_record_id) REFERENCES hr.payroll_records(id) ON DELETE CASCADE;


--
-- Name: payroll_calculation_snapshots payroll_calculation_snapshots_policy_settings_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_calculation_snapshots
    ADD CONSTRAINT payroll_calculation_snapshots_policy_settings_id_fkey FOREIGN KEY (policy_settings_id) REFERENCES hr.payroll_policy_settings(id) ON DELETE SET NULL;


--
-- Name: payroll_calculation_snapshots payroll_calculation_snapshots_working_schedule_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_calculation_snapshots
    ADD CONSTRAINT payroll_calculation_snapshots_working_schedule_id_fkey FOREIGN KEY (working_schedule_id) REFERENCES hr.working_schedules(id) ON DELETE SET NULL;


--
-- Name: payroll_components payroll_components_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_components
    ADD CONSTRAINT payroll_components_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: payroll_line_items payroll_line_items_component_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_line_items
    ADD CONSTRAINT payroll_line_items_component_id_fkey FOREIGN KEY (component_id) REFERENCES hr.payroll_components(id) ON DELETE SET NULL;


--
-- Name: payroll_line_items payroll_line_items_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_line_items
    ADD CONSTRAINT payroll_line_items_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: payroll_line_items payroll_line_items_payroll_record_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_line_items
    ADD CONSTRAINT payroll_line_items_payroll_record_id_fkey FOREIGN KEY (payroll_record_id) REFERENCES hr.payroll_records(id) ON DELETE CASCADE;


--
-- Name: payroll_periods payroll_periods_approved_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_periods
    ADD CONSTRAINT payroll_periods_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: payroll_periods payroll_periods_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_periods
    ADD CONSTRAINT payroll_periods_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: payroll_periods payroll_periods_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_periods
    ADD CONSTRAINT payroll_periods_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: payroll_policy_settings payroll_policy_settings_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_policy_settings
    ADD CONSTRAINT payroll_policy_settings_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: payroll_records payroll_records_adjusts_record_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_records
    ADD CONSTRAINT payroll_records_adjusts_record_id_fkey FOREIGN KEY (adjusts_record_id) REFERENCES hr.payroll_records(id) ON DELETE SET NULL;


--
-- Name: payroll_records payroll_records_approved_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_records
    ADD CONSTRAINT payroll_records_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: payroll_records payroll_records_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_records
    ADD CONSTRAINT payroll_records_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: payroll_records payroll_records_employee_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_records
    ADD CONSTRAINT payroll_records_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES core.users(id);


--
-- Name: payroll_records payroll_records_payroll_period_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_records
    ADD CONSTRAINT payroll_records_payroll_period_id_fkey FOREIGN KEY (payroll_period_id) REFERENCES hr.payroll_periods(id) ON DELETE SET NULL;


--
-- Name: payroll_records payroll_records_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.payroll_records
    ADD CONSTRAINT payroll_records_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: training_participants training_participants_member_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.training_participants
    ADD CONSTRAINT training_participants_member_id_fkey FOREIGN KEY (member_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: training_participants training_participants_training_record_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.training_participants
    ADD CONSTRAINT training_participants_training_record_id_fkey FOREIGN KEY (training_record_id) REFERENCES hr.training_records(id) ON DELETE CASCADE;


--
-- Name: training_records training_records_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.training_records
    ADD CONSTRAINT training_records_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: training_records training_records_trainer_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.training_records
    ADD CONSTRAINT training_records_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: work_assignments work_assignments_assigned_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_assignments
    ADD CONSTRAINT work_assignments_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: work_assignments work_assignments_project_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_assignments
    ADD CONSTRAINT work_assignments_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE CASCADE;


--
-- Name: work_assignments work_assignments_task_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_assignments
    ADD CONSTRAINT work_assignments_task_id_fkey FOREIGN KEY (task_id) REFERENCES projects.tasks(id) ON DELETE CASCADE;


--
-- Name: work_assignments work_assignments_user_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_assignments
    ADD CONSTRAINT work_assignments_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: work_progress_updates work_progress_updates_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_progress_updates
    ADD CONSTRAINT work_progress_updates_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: work_progress_updates work_progress_updates_project_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_progress_updates
    ADD CONSTRAINT work_progress_updates_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: work_progress_updates work_progress_updates_task_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_progress_updates
    ADD CONSTRAINT work_progress_updates_task_id_fkey FOREIGN KEY (task_id) REFERENCES projects.tasks(id) ON DELETE SET NULL;


--
-- Name: work_progress_updates work_progress_updates_user_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_progress_updates
    ADD CONSTRAINT work_progress_updates_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id);


--
-- Name: work_sessions work_sessions_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_sessions
    ADD CONSTRAINT work_sessions_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: work_sessions work_sessions_project_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_sessions
    ADD CONSTRAINT work_sessions_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: work_sessions work_sessions_task_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_sessions
    ADD CONSTRAINT work_sessions_task_id_fkey FOREIGN KEY (task_id) REFERENCES projects.tasks(id) ON DELETE SET NULL;


--
-- Name: work_sessions work_sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_sessions
    ADD CONSTRAINT work_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id);


--
-- Name: working_schedules working_schedules_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.working_schedules
    ADD CONSTRAINT working_schedules_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: working_schedules working_schedules_employee_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.working_schedules
    ADD CONSTRAINT working_schedules_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: borrow_lines borrow_lines_borrow_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_lines
    ADD CONSTRAINT borrow_lines_borrow_id_fkey FOREIGN KEY (borrow_id) REFERENCES inventory.borrow_records(id) ON DELETE CASCADE;


--
-- Name: borrow_lines borrow_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_lines
    ADD CONSTRAINT borrow_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: borrow_lines borrow_lines_item_unit_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_lines
    ADD CONSTRAINT borrow_lines_item_unit_id_fkey FOREIGN KEY (item_unit_id) REFERENCES inventory.item_units(id) ON DELETE SET NULL;


--
-- Name: borrow_lines borrow_lines_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_lines
    ADD CONSTRAINT borrow_lines_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id);


--
-- Name: borrow_lines borrow_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_lines
    ADD CONSTRAINT borrow_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: borrow_lines borrow_lines_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_lines
    ADD CONSTRAINT borrow_lines_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id);


--
-- Name: borrow_records borrow_records_approved_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_records
    ADD CONSTRAINT borrow_records_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: borrow_records borrow_records_borrower_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_records
    ADD CONSTRAINT borrow_records_borrower_id_fkey FOREIGN KEY (borrower_id) REFERENCES core.users(id);


--
-- Name: borrow_records borrow_records_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_records
    ADD CONSTRAINT borrow_records_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: borrow_returns borrow_returns_borrow_line_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_returns
    ADD CONSTRAINT borrow_returns_borrow_line_id_fkey FOREIGN KEY (borrow_line_id) REFERENCES inventory.borrow_lines(id) ON DELETE CASCADE;


--
-- Name: borrow_returns borrow_returns_location_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_returns
    ADD CONSTRAINT borrow_returns_location_id_fkey FOREIGN KEY (location_id) REFERENCES inventory.warehouse_locations(id);


--
-- Name: borrow_returns borrow_returns_received_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.borrow_returns
    ADD CONSTRAINT borrow_returns_received_by_fkey FOREIGN KEY (received_by) REFERENCES core.users(id);


--
-- Name: brands brands_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.brands
    ADD CONSTRAINT brands_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: warehouses fk_inventory_warehouses_manager; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.warehouses
    ADD CONSTRAINT fk_inventory_warehouses_manager FOREIGN KEY (manager_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: item_categories item_categories_parent_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_categories
    ADD CONSTRAINT item_categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES inventory.item_categories(id) ON DELETE SET NULL;


--
-- Name: item_equivalent_groups item_equivalent_groups_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_equivalent_groups
    ADD CONSTRAINT item_equivalent_groups_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: item_lots item_lots_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_lots
    ADD CONSTRAINT item_lots_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: item_lots item_lots_supplier_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_lots
    ADD CONSTRAINT item_lots_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES procurement.suppliers(id) ON DELETE SET NULL;


--
-- Name: item_suppliers item_suppliers_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_suppliers
    ADD CONSTRAINT item_suppliers_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE CASCADE;


--
-- Name: item_suppliers item_suppliers_supplier_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_suppliers
    ADD CONSTRAINT item_suppliers_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES procurement.suppliers(id) ON DELETE CASCADE;


--
-- Name: item_units item_units_current_location_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_units
    ADD CONSTRAINT item_units_current_location_id_fkey FOREIGN KEY (current_location_id) REFERENCES inventory.warehouse_locations(id) ON DELETE SET NULL;


--
-- Name: item_units item_units_current_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_units
    ADD CONSTRAINT item_units_current_warehouse_id_fkey FOREIGN KEY (current_warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE SET NULL;


--
-- Name: item_units item_units_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_units
    ADD CONSTRAINT item_units_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: items items_brand_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_brand_id_fkey FOREIGN KEY (brand_id) REFERENCES inventory.brands(id);


--
-- Name: items items_category_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_category_id_fkey FOREIGN KEY (category_id) REFERENCES inventory.item_categories(id) ON DELETE SET NULL;


--
-- Name: items items_company_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_company_id_fkey FOREIGN KEY (company_id) REFERENCES inventory.companies(id) ON DELETE SET NULL;


--
-- Name: items items_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: items items_equivalent_group_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_equivalent_group_id_fkey FOREIGN KEY (equivalent_group_id) REFERENCES inventory.item_equivalent_groups(id) ON DELETE SET NULL;


--
-- Name: items items_unit_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES inventory.units(id) ON DELETE RESTRICT;


--
-- Name: pending_receipt_lines pending_receipt_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.pending_receipt_lines
    ADD CONSTRAINT pending_receipt_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE SET NULL;


--
-- Name: pending_receipt_lines pending_receipt_lines_pending_receipt_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.pending_receipt_lines
    ADD CONSTRAINT pending_receipt_lines_pending_receipt_id_fkey FOREIGN KEY (pending_receipt_id) REFERENCES inventory.pending_receipts(id) ON DELETE CASCADE;


--
-- Name: purchase_receipt_lines purchase_receipt_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipt_lines
    ADD CONSTRAINT purchase_receipt_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: purchase_receipt_lines purchase_receipt_lines_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipt_lines
    ADD CONSTRAINT purchase_receipt_lines_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id);


--
-- Name: purchase_receipt_lines purchase_receipt_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipt_lines
    ADD CONSTRAINT purchase_receipt_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: purchase_receipt_lines purchase_receipt_lines_po_line_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipt_lines
    ADD CONSTRAINT purchase_receipt_lines_po_line_id_fkey FOREIGN KEY (po_line_id) REFERENCES procurement.purchase_order_lines(id) ON DELETE RESTRICT;


--
-- Name: purchase_receipt_lines purchase_receipt_lines_receipt_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipt_lines
    ADD CONSTRAINT purchase_receipt_lines_receipt_id_fkey FOREIGN KEY (receipt_id) REFERENCES inventory.purchase_receipts(id) ON DELETE CASCADE;


--
-- Name: purchase_receipt_lines purchase_receipt_lines_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipt_lines
    ADD CONSTRAINT purchase_receipt_lines_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id);


--
-- Name: purchase_receipts purchase_receipts_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipts
    ADD CONSTRAINT purchase_receipts_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: purchase_receipts purchase_receipts_po_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipts
    ADD CONSTRAINT purchase_receipts_po_id_fkey FOREIGN KEY (po_id) REFERENCES procurement.purchase_orders(id) ON DELETE SET NULL;


--
-- Name: purchase_receipts purchase_receipts_supplier_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.purchase_receipts
    ADD CONSTRAINT purchase_receipts_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES procurement.suppliers(id) ON DELETE SET NULL;


--
-- Name: requisition_lines requisition_lines_issued_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_issued_by_fkey FOREIGN KEY (issued_by) REFERENCES core.users(id);


--
-- Name: requisition_lines requisition_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: requisition_lines requisition_lines_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id);


--
-- Name: requisition_lines requisition_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: requisition_lines requisition_lines_requisition_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_requisition_id_fkey FOREIGN KEY (requisition_id) REFERENCES inventory.requisitions(id) ON DELETE CASCADE;


--
-- Name: requisition_lines requisition_lines_returned_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_returned_by_fkey FOREIGN KEY (returned_by) REFERENCES core.users(id);


--
-- Name: requisition_lines requisition_lines_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: requisitions requisitions_approved_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisitions
    ADD CONSTRAINT requisitions_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: requisitions requisitions_project_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisitions
    ADD CONSTRAINT requisitions_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: requisitions requisitions_requested_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisitions
    ADD CONSTRAINT requisitions_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES core.users(id);


--
-- Name: stock_adjustment_lines stock_adjustment_lines_adjustment_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_adjustment_id_fkey FOREIGN KEY (adjustment_id) REFERENCES inventory.stock_adjustments(id) ON DELETE CASCADE;


--
-- Name: stock_adjustment_lines stock_adjustment_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_adjustment_lines stock_adjustment_lines_item_unit_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_item_unit_id_fkey FOREIGN KEY (item_unit_id) REFERENCES inventory.item_units(id) ON DELETE SET NULL;


--
-- Name: stock_adjustment_lines stock_adjustment_lines_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id);


--
-- Name: stock_adjustment_lines stock_adjustment_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: stock_adjustment_lines stock_adjustment_lines_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id);


--
-- Name: stock_adjustments stock_adjustments_adjusted_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustments
    ADD CONSTRAINT stock_adjustments_adjusted_by_fkey FOREIGN KEY (adjusted_by) REFERENCES core.users(id);


--
-- Name: stock_adjustments stock_adjustments_approved_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustments
    ADD CONSTRAINT stock_adjustments_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES core.users(id);


--
-- Name: stock_balances stock_balances_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_balances
    ADD CONSTRAINT stock_balances_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_balances stock_balances_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_balances
    ADD CONSTRAINT stock_balances_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE RESTRICT;


--
-- Name: stock_balances stock_balances_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_balances
    ADD CONSTRAINT stock_balances_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_count_lines stock_count_lines_count_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_count_lines
    ADD CONSTRAINT stock_count_lines_count_id_fkey FOREIGN KEY (count_id) REFERENCES inventory.stock_counts(id) ON DELETE CASCADE;


--
-- Name: stock_count_lines stock_count_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_count_lines
    ADD CONSTRAINT stock_count_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_count_lines stock_count_lines_location_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_count_lines
    ADD CONSTRAINT stock_count_lines_location_id_fkey FOREIGN KEY (location_id) REFERENCES inventory.warehouse_locations(id) ON DELETE RESTRICT;


--
-- Name: stock_count_lines stock_count_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_count_lines
    ADD CONSTRAINT stock_count_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE RESTRICT;


--
-- Name: stock_counts stock_counts_approved_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_counts
    ADD CONSTRAINT stock_counts_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES core.users(id);


--
-- Name: stock_counts stock_counts_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_counts
    ADD CONSTRAINT stock_counts_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: stock_counts stock_counts_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_counts
    ADD CONSTRAINT stock_counts_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id) ON DELETE RESTRICT;


--
-- Name: stock_counts stock_counts_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_counts
    ADD CONSTRAINT stock_counts_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_disposal_lines stock_disposal_lines_disposal_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposal_lines
    ADD CONSTRAINT stock_disposal_lines_disposal_id_fkey FOREIGN KEY (disposal_id) REFERENCES inventory.stock_disposals(id) ON DELETE CASCADE;


--
-- Name: stock_disposal_lines stock_disposal_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposal_lines
    ADD CONSTRAINT stock_disposal_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_disposal_lines stock_disposal_lines_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposal_lines
    ADD CONSTRAINT stock_disposal_lines_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id) ON DELETE RESTRICT;


--
-- Name: stock_disposal_lines stock_disposal_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposal_lines
    ADD CONSTRAINT stock_disposal_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE RESTRICT;


--
-- Name: stock_disposal_lines stock_disposal_lines_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposal_lines
    ADD CONSTRAINT stock_disposal_lines_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_disposals stock_disposals_approved_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposals
    ADD CONSTRAINT stock_disposals_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES core.users(id);


--
-- Name: stock_disposals stock_disposals_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_disposals
    ADD CONSTRAINT stock_disposals_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: stock_ledger stock_ledger_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_ledger stock_ledger_item_unit_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_item_unit_id_fkey FOREIGN KEY (item_unit_id) REFERENCES inventory.item_units(id) ON DELETE SET NULL;


--
-- Name: stock_ledger stock_ledger_location_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_location_id_fkey FOREIGN KEY (location_id) REFERENCES inventory.warehouse_locations(id) ON DELETE RESTRICT;


--
-- Name: stock_ledger stock_ledger_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: stock_ledger stock_ledger_performed_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_performed_by_fkey FOREIGN KEY (performed_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: stock_ledger stock_ledger_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_ledger stock_ledger_work_order_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_work_order_id_fkey FOREIGN KEY (work_order_id) REFERENCES operations.work_orders(id) ON DELETE SET NULL;


--
-- Name: stock_location_balances stock_location_balances_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_location_balances
    ADD CONSTRAINT stock_location_balances_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_location_balances stock_location_balances_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_location_balances
    ADD CONSTRAINT stock_location_balances_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id) ON DELETE RESTRICT;


--
-- Name: stock_location_balances stock_location_balances_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_location_balances
    ADD CONSTRAINT stock_location_balances_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE RESTRICT;


--
-- Name: stock_location_balances stock_location_balances_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_location_balances
    ADD CONSTRAINT stock_location_balances_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_reservations stock_reservations_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_reservations
    ADD CONSTRAINT stock_reservations_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_reservations stock_reservations_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_reservations
    ADD CONSTRAINT stock_reservations_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: stock_reservations stock_reservations_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_reservations
    ADD CONSTRAINT stock_reservations_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_transfer_lines stock_transfer_lines_from_location_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_from_location_id_fkey FOREIGN KEY (from_location_id) REFERENCES inventory.warehouse_locations(id);


--
-- Name: stock_transfer_lines stock_transfer_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_transfer_lines stock_transfer_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: stock_transfer_lines stock_transfer_lines_to_location_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_to_location_id_fkey FOREIGN KEY (to_location_id) REFERENCES inventory.warehouse_locations(id);


--
-- Name: stock_transfer_lines stock_transfer_lines_transfer_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_transfer_id_fkey FOREIGN KEY (transfer_id) REFERENCES inventory.stock_transfers(id) ON DELETE CASCADE;


--
-- Name: stock_transfers stock_transfers_from_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfers
    ADD CONSTRAINT stock_transfers_from_warehouse_id_fkey FOREIGN KEY (from_warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_transfers stock_transfers_to_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfers
    ADD CONSTRAINT stock_transfers_to_warehouse_id_fkey FOREIGN KEY (to_warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: stock_transfers stock_transfers_transferred_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_transfers
    ADD CONSTRAINT stock_transfers_transferred_by_fkey FOREIGN KEY (transferred_by) REFERENCES core.users(id);


--
-- Name: supplier_return_lines supplier_return_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_return_lines
    ADD CONSTRAINT supplier_return_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: supplier_return_lines supplier_return_lines_location_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_return_lines
    ADD CONSTRAINT supplier_return_lines_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id) ON DELETE RESTRICT;


--
-- Name: supplier_return_lines supplier_return_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_return_lines
    ADD CONSTRAINT supplier_return_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE RESTRICT;


--
-- Name: supplier_return_lines supplier_return_lines_receipt_line_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_return_lines
    ADD CONSTRAINT supplier_return_lines_receipt_line_id_fkey FOREIGN KEY (receipt_line_id) REFERENCES inventory.purchase_receipt_lines(id) ON DELETE RESTRICT;


--
-- Name: supplier_return_lines supplier_return_lines_return_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_return_lines
    ADD CONSTRAINT supplier_return_lines_return_id_fkey FOREIGN KEY (supplier_return_id) REFERENCES inventory.supplier_returns(id) ON DELETE CASCADE;


--
-- Name: supplier_return_lines supplier_return_lines_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_return_lines
    ADD CONSTRAINT supplier_return_lines_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE RESTRICT;


--
-- Name: supplier_returns supplier_returns_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_returns
    ADD CONSTRAINT supplier_returns_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: supplier_returns supplier_returns_purchase_receipt_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_returns
    ADD CONSTRAINT supplier_returns_purchase_receipt_id_fkey FOREIGN KEY (purchase_receipt_id) REFERENCES inventory.purchase_receipts(id) ON DELETE RESTRICT;


--
-- Name: supplier_returns supplier_returns_supplier_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.supplier_returns
    ADD CONSTRAINT supplier_returns_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES procurement.suppliers(id) ON DELETE RESTRICT;


--
-- Name: warehouse_locations warehouse_locations_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.warehouse_locations
    ADD CONSTRAINT warehouse_locations_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE CASCADE;


--
-- Name: warehouses warehouses_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.warehouses
    ADD CONSTRAINT warehouses_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: contracts contracts_client_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.contracts
    ADD CONSTRAINT contracts_client_id_fkey FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE SET NULL;


--
-- Name: contracts contracts_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.contracts
    ADD CONSTRAINT contracts_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: contracts fk_contracts_project; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.contracts
    ADD CONSTRAINT fk_contracts_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: job_parts fk_job_parts_item; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT fk_job_parts_item FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: job_parts fk_job_parts_requested_by; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT fk_job_parts_requested_by FOREIGN KEY (requested_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: maintenance_schedules fk_maintenance_schedules_asset; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.maintenance_schedules
    ADD CONSTRAINT fk_maintenance_schedules_asset FOREIGN KEY (asset_id) REFERENCES assets.assets(id) ON DELETE SET NULL;


--
-- Name: maintenance_schedules fk_maintenance_schedules_assigned_to; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.maintenance_schedules
    ADD CONSTRAINT fk_maintenance_schedules_assigned_to FOREIGN KEY (assigned_to) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: qc_inspections fk_qc_inspections_asset; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_inspections
    ADD CONSTRAINT fk_qc_inspections_asset FOREIGN KEY (asset_id) REFERENCES assets.assets(id) ON DELETE SET NULL;


--
-- Name: qc_inspections fk_qc_inspections_inspector; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_inspections
    ADD CONSTRAINT fk_qc_inspections_inspector FOREIGN KEY (inspector) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: qc_inspections fk_qc_inspections_project; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_inspections
    ADD CONSTRAINT fk_qc_inspections_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: safety_corrective_actions fk_safety_corrective_actions_assigned_to; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_corrective_actions
    ADD CONSTRAINT fk_safety_corrective_actions_assigned_to FOREIGN KEY (assigned_to) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: safety_incidents fk_safety_incidents_closed_by; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_incidents
    ADD CONSTRAINT fk_safety_incidents_closed_by FOREIGN KEY (closed_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: safety_incidents fk_safety_incidents_project; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_incidents
    ADD CONSTRAINT fk_safety_incidents_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: safety_incidents fk_safety_incidents_reported_by; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_incidents
    ADD CONSTRAINT fk_safety_incidents_reported_by FOREIGN KEY (reported_by) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: scheduled_jobs fk_scheduled_jobs_project; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.scheduled_jobs
    ADD CONSTRAINT fk_scheduled_jobs_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: technician_reports fk_technician_reports_invoice; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT fk_technician_reports_invoice FOREIGN KEY (invoice_id) REFERENCES sales.invoices(id) ON DELETE SET NULL;


--
-- Name: technician_reports fk_technician_reports_journal_entry; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT fk_technician_reports_journal_entry FOREIGN KEY (journal_entry_id) REFERENCES accounting.journal_entries(id) ON DELETE SET NULL;


--
-- Name: technician_reports fk_technician_reports_project; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT fk_technician_reports_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: technician_reports fk_technician_reports_technician; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT fk_technician_reports_technician FOREIGN KEY (technician_id) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: work_orders fk_work_orders_asset; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_orders
    ADD CONSTRAINT fk_work_orders_asset FOREIGN KEY (asset_id) REFERENCES assets.assets(id) ON DELETE SET NULL;


--
-- Name: work_orders fk_work_orders_assigned_to; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_orders
    ADD CONSTRAINT fk_work_orders_assigned_to FOREIGN KEY (assigned_to) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: work_orders fk_work_orders_project; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_orders
    ADD CONSTRAINT fk_work_orders_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE RESTRICT;


--
-- Name: work_orders fk_work_orders_requested_by; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_orders
    ADD CONSTRAINT fk_work_orders_requested_by FOREIGN KEY (requested_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: job_part_stock_reservations job_part_stock_reservations_job_part_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_part_stock_reservations
    ADD CONSTRAINT job_part_stock_reservations_job_part_id_fkey FOREIGN KEY (job_part_id) REFERENCES operations.job_parts(id) ON DELETE CASCADE;


--
-- Name: job_part_stock_reservations job_part_stock_reservations_stock_reservation_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_part_stock_reservations
    ADD CONSTRAINT job_part_stock_reservations_stock_reservation_id_fkey FOREIGN KEY (stock_reservation_id) REFERENCES inventory.stock_reservations(id) ON DELETE CASCADE;


--
-- Name: job_part_usages job_part_usages_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_part_usages
    ADD CONSTRAINT job_part_usages_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: job_part_usages job_part_usages_job_part_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_part_usages
    ADD CONSTRAINT job_part_usages_job_part_id_fkey FOREIGN KEY (job_part_id) REFERENCES operations.job_parts(id) ON DELETE CASCADE;


--
-- Name: job_part_usages job_part_usages_user_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_part_usages
    ADD CONSTRAINT job_part_usages_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE RESTRICT;


--
-- Name: job_parts job_parts_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: job_parts job_parts_issued_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_issued_by_fkey FOREIGN KEY (issued_by) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: job_parts job_parts_technician_report_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_technician_report_id_fkey FOREIGN KEY (technician_report_id) REFERENCES operations.technician_reports(id) ON DELETE CASCADE;


--
-- Name: job_parts job_parts_warehouse_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE SET NULL;


--
-- Name: job_parts job_parts_location_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_location_fkey FOREIGN KEY (location_id, warehouse_id) REFERENCES inventory.warehouse_locations(id, warehouse_id);


--
-- Name: job_parts job_parts_lot_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.item_lots(id) ON DELETE SET NULL;


--
-- Name: job_parts job_parts_item_unit_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_item_unit_id_fkey FOREIGN KEY (item_unit_id) REFERENCES inventory.item_units(id) ON DELETE SET NULL;


--
-- Name: job_parts job_parts_work_order_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_work_order_id_fkey FOREIGN KEY (work_order_id) REFERENCES operations.work_orders(id) ON DELETE CASCADE;


--
-- Name: job_parts job_parts_work_session_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.job_parts
    ADD CONSTRAINT job_parts_work_session_id_fkey FOREIGN KEY (work_session_id) REFERENCES hr.work_sessions(id) ON DELETE SET NULL;


--
-- Name: maintenance_schedules maintenance_schedules_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.maintenance_schedules
    ADD CONSTRAINT maintenance_schedules_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: qc_checklist_items qc_checklist_items_qc_inspection_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_checklist_items
    ADD CONSTRAINT qc_checklist_items_qc_inspection_id_fkey FOREIGN KEY (qc_inspection_id) REFERENCES operations.qc_inspections(id) ON DELETE CASCADE;


--
-- Name: qc_inspections qc_inspections_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_inspections
    ADD CONSTRAINT qc_inspections_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: qc_inspections qc_inspections_work_order_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.qc_inspections
    ADD CONSTRAINT qc_inspections_work_order_id_fkey FOREIGN KEY (work_order_id) REFERENCES operations.work_orders(id) ON DELETE SET NULL;


--
-- Name: safety_corrective_actions safety_corrective_actions_safety_incident_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_corrective_actions
    ADD CONSTRAINT safety_corrective_actions_safety_incident_id_fkey FOREIGN KEY (safety_incident_id) REFERENCES operations.safety_incidents(id) ON DELETE CASCADE;


--
-- Name: safety_incidents safety_incidents_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.safety_incidents
    ADD CONSTRAINT safety_incidents_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: scheduled_jobs scheduled_jobs_client_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.scheduled_jobs
    ADD CONSTRAINT scheduled_jobs_client_id_fkey FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE SET NULL;


--
-- Name: scheduled_jobs scheduled_jobs_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.scheduled_jobs
    ADD CONSTRAINT scheduled_jobs_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: technician_reports technician_reports_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT technician_reports_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: technician_reports technician_reports_scheduled_job_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT technician_reports_scheduled_job_id_fkey FOREIGN KEY (scheduled_job_id) REFERENCES operations.scheduled_jobs(id) ON DELETE SET NULL;


--
-- Name: technician_reports technician_reports_work_order_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT technician_reports_work_order_id_fkey FOREIGN KEY (work_order_id) REFERENCES operations.work_orders(id) ON DELETE SET NULL;


--
-- Name: technician_reports technician_reports_work_session_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.technician_reports
    ADD CONSTRAINT technician_reports_work_session_id_fkey FOREIGN KEY (work_session_id) REFERENCES hr.work_sessions(id) ON DELETE SET NULL;


--
-- Name: work_orders work_orders_created_by_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_orders
    ADD CONSTRAINT work_orders_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: kpi_goals fk_kpi_goals_assigned_to; Type: FK CONSTRAINT; Schema: performance; Owner: postgres
--

ALTER TABLE ONLY performance.kpi_goals
    ADD CONSTRAINT fk_kpi_goals_assigned_to FOREIGN KEY (assigned_to) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: kpi_goals fk_kpi_goals_project; Type: FK CONSTRAINT; Schema: performance; Owner: postgres
--

ALTER TABLE ONLY performance.kpi_goals
    ADD CONSTRAINT fk_kpi_goals_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: kpi_goals kpi_goals_created_by_fkey; Type: FK CONSTRAINT; Schema: performance; Owner: postgres
--

ALTER TABLE ONLY performance.kpi_goals
    ADD CONSTRAINT kpi_goals_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: client_access_tokens client_access_tokens_created_by_fkey; Type: FK CONSTRAINT; Schema: portal; Owner: postgres
--

ALTER TABLE ONLY portal.client_access_tokens
    ADD CONSTRAINT client_access_tokens_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: client_feedback client_feedback_access_token_id_fkey; Type: FK CONSTRAINT; Schema: portal; Owner: postgres
--

ALTER TABLE ONLY portal.client_feedback
    ADD CONSTRAINT client_feedback_access_token_id_fkey FOREIGN KEY (access_token_id) REFERENCES portal.client_access_tokens(id) ON DELETE CASCADE;


--
-- Name: client_feedback fk_portal_feedback_client; Type: FK CONSTRAINT; Schema: portal; Owner: postgres
--

ALTER TABLE ONLY portal.client_feedback
    ADD CONSTRAINT fk_portal_feedback_client FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE CASCADE;


--
-- Name: client_access_tokens fk_portal_tokens_client; Type: FK CONSTRAINT; Schema: portal; Owner: postgres
--

ALTER TABLE ONLY portal.client_access_tokens
    ADD CONSTRAINT fk_portal_tokens_client FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE CASCADE;


--
-- Name: purchase_order_lines fk_procurement_po_lines_item; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_order_lines
    ADD CONSTRAINT fk_procurement_po_lines_item FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE SET NULL;


--
-- Name: purchase_orders fk_procurement_po_project; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_orders
    ADD CONSTRAINT fk_procurement_po_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: quote_request_lines fk_procurement_rfq_lines_item; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.quote_request_lines
    ADD CONSTRAINT fk_procurement_rfq_lines_item FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE SET NULL;


--
-- Name: quote_requests fk_procurement_rfq_project; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.quote_requests
    ADD CONSTRAINT fk_procurement_rfq_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: purchase_order_lines purchase_order_lines_purchase_order_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_order_lines
    ADD CONSTRAINT purchase_order_lines_purchase_order_id_fkey FOREIGN KEY (purchase_order_id) REFERENCES procurement.purchase_orders(id) ON DELETE CASCADE;


--
-- Name: purchase_orders purchase_orders_awarded_from_quote_request_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_orders
    ADD CONSTRAINT purchase_orders_awarded_from_quote_request_id_fkey FOREIGN KEY (awarded_from_quote_request_id) REFERENCES procurement.quote_requests(id) ON DELETE SET NULL;


--
-- Name: purchase_orders purchase_orders_created_by_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_orders
    ADD CONSTRAINT purchase_orders_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: purchase_orders purchase_orders_supplier_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.purchase_orders
    ADD CONSTRAINT purchase_orders_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES procurement.suppliers(id) ON DELETE SET NULL;


--
-- Name: quote_request_lines quote_request_lines_quote_request_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.quote_request_lines
    ADD CONSTRAINT quote_request_lines_quote_request_id_fkey FOREIGN KEY (quote_request_id) REFERENCES procurement.quote_requests(id) ON DELETE CASCADE;


--
-- Name: quote_requests quote_requests_awarded_supplier_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.quote_requests
    ADD CONSTRAINT quote_requests_awarded_supplier_id_fkey FOREIGN KEY (awarded_supplier_id) REFERENCES procurement.suppliers(id) ON DELETE SET NULL;


--
-- Name: quote_requests quote_requests_created_by_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.quote_requests
    ADD CONSTRAINT quote_requests_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: supplier_quote_lines supplier_quote_lines_quote_request_line_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.supplier_quote_lines
    ADD CONSTRAINT supplier_quote_lines_quote_request_line_id_fkey FOREIGN KEY (quote_request_line_id) REFERENCES procurement.quote_request_lines(id) ON DELETE SET NULL;


--
-- Name: supplier_quote_lines supplier_quote_lines_supplier_quote_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.supplier_quote_lines
    ADD CONSTRAINT supplier_quote_lines_supplier_quote_id_fkey FOREIGN KEY (supplier_quote_id) REFERENCES procurement.supplier_quotes(id) ON DELETE CASCADE;


--
-- Name: supplier_quotes supplier_quotes_created_by_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.supplier_quotes
    ADD CONSTRAINT supplier_quotes_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: supplier_quotes supplier_quotes_quote_request_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.supplier_quotes
    ADD CONSTRAINT supplier_quotes_quote_request_id_fkey FOREIGN KEY (quote_request_id) REFERENCES procurement.quote_requests(id) ON DELETE CASCADE;


--
-- Name: supplier_quotes supplier_quotes_supplier_id_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.supplier_quotes
    ADD CONSTRAINT supplier_quotes_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES procurement.suppliers(id) ON DELETE CASCADE;


--
-- Name: suppliers suppliers_created_by_fkey; Type: FK CONSTRAINT; Schema: procurement; Owner: postgres
--

ALTER TABLE ONLY procurement.suppliers
    ADD CONSTRAINT suppliers_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: tasks fk_tasks_assignee; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.tasks
    ADD CONSTRAINT fk_tasks_assignee FOREIGN KEY (assignee) REFERENCES core.users(id) ON DELETE SET NULL;


--
-- Name: projects projects_client_id_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.projects
    ADD CONSTRAINT projects_client_id_fkey FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE SET NULL;


--
-- Name: projects projects_created_by_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.projects
    ADD CONSTRAINT projects_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: tasks tasks_project_id_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.tasks
    ADD CONSTRAINT tasks_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE CASCADE;


--
-- Name: time_entries time_entries_created_by_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.time_entries
    ADD CONSTRAINT time_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: time_entries time_entries_project_id_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.time_entries
    ADD CONSTRAINT time_entries_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: time_entries time_entries_task_id_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.time_entries
    ADD CONSTRAINT time_entries_task_id_fkey FOREIGN KEY (task_id) REFERENCES projects.tasks(id) ON DELETE SET NULL;


--
-- Name: quotation_lines fk_quotation_lines_external_group; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_lines
    ADD CONSTRAINT fk_quotation_lines_external_group FOREIGN KEY (external_group_id) REFERENCES sales.quotation_external_groups(id) ON DELETE SET NULL;


--
-- Name: quotation_lines fk_quotation_lines_external_part; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_lines
    ADD CONSTRAINT fk_quotation_lines_external_part FOREIGN KEY (external_part_id) REFERENCES sales.quotation_external_parts(id) ON DELETE SET NULL;


--
-- Name: quotations fk_quotations_company; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT fk_quotations_company FOREIGN KEY (company_id) REFERENCES inventory.companies(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: invoice_lines fk_sales_invoice_lines_item; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoice_lines
    ADD CONSTRAINT fk_sales_invoice_lines_item FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE SET NULL;


--
-- Name: invoices fk_sales_invoices_client; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoices
    ADD CONSTRAINT fk_sales_invoices_client FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE SET NULL;


--
-- Name: invoices fk_sales_invoices_project; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoices
    ADD CONSTRAINT fk_sales_invoices_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: invoices fk_sales_invoices_scheduled_job; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoices
    ADD CONSTRAINT fk_sales_invoices_scheduled_job FOREIGN KEY (scheduled_job_id) REFERENCES operations.scheduled_jobs(id) ON DELETE SET NULL;


--
-- Name: payments fk_sales_payments_journal_entry; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.payments
    ADD CONSTRAINT fk_sales_payments_journal_entry FOREIGN KEY (journal_entry_id) REFERENCES accounting.journal_entries(id) ON DELETE SET NULL;


--
-- Name: quotation_lines fk_sales_quotation_lines_item; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_lines
    ADD CONSTRAINT fk_sales_quotation_lines_item FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE SET NULL;


--
-- Name: quotations fk_sales_quotations_client; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT fk_sales_quotations_client FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE SET NULL;


--
-- Name: quotations fk_sales_quotations_project; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT fk_sales_quotations_project FOREIGN KEY (project_id) REFERENCES projects.projects(id) ON DELETE SET NULL;


--
-- Name: recurring_invoice_template_lines fk_sales_recurring_template_lines_item; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.recurring_invoice_template_lines
    ADD CONSTRAINT fk_sales_recurring_template_lines_item FOREIGN KEY (item_id) REFERENCES inventory.items(id) ON DELETE SET NULL;


--
-- Name: recurring_invoice_templates fk_sales_recurring_templates_client; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.recurring_invoice_templates
    ADD CONSTRAINT fk_sales_recurring_templates_client FOREIGN KEY (client_id) REFERENCES crm.clients(id) ON DELETE SET NULL;


--
-- Name: invoice_lines invoice_lines_invoice_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoice_lines
    ADD CONSTRAINT invoice_lines_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES sales.invoices(id) ON DELETE CASCADE;


--
-- Name: invoices invoices_created_by_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoices
    ADD CONSTRAINT invoices_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: invoices invoices_recurring_template_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.invoices
    ADD CONSTRAINT invoices_recurring_template_id_fkey FOREIGN KEY (recurring_template_id) REFERENCES sales.recurring_invoice_templates(id) ON DELETE SET NULL;


--
-- Name: payments payments_created_by_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.payments
    ADD CONSTRAINT payments_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: payments payments_invoice_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.payments
    ADD CONSTRAINT payments_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES sales.invoices(id) ON DELETE RESTRICT;


--
-- Name: payments payments_reverses_payment_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.payments
    ADD CONSTRAINT payments_reverses_payment_id_fkey FOREIGN KEY (reverses_payment_id) REFERENCES sales.payments(id) ON DELETE RESTRICT;


--
-- Name: quotation_external_groups quotation_external_groups_purchase_order_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_external_groups
    ADD CONSTRAINT quotation_external_groups_purchase_order_id_fkey FOREIGN KEY (purchase_order_id) REFERENCES procurement.purchase_orders(id) ON DELETE SET NULL;


--
-- Name: quotation_external_groups quotation_external_groups_quotation_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_external_groups
    ADD CONSTRAINT quotation_external_groups_quotation_id_fkey FOREIGN KEY (quotation_id) REFERENCES sales.quotations(id) ON DELETE CASCADE;


--
-- Name: quotation_external_parts quotation_external_parts_group_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_external_parts
    ADD CONSTRAINT quotation_external_parts_group_id_fkey FOREIGN KEY (group_id) REFERENCES sales.quotation_external_groups(id) ON DELETE CASCADE;


--
-- Name: quotation_lines quotation_lines_quotation_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotation_lines
    ADD CONSTRAINT quotation_lines_quotation_id_fkey FOREIGN KEY (quotation_id) REFERENCES sales.quotations(id) ON DELETE CASCADE;


--
-- Name: quotations quotations_converted_to_invoice_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT quotations_converted_to_invoice_id_fkey FOREIGN KEY (converted_to_invoice_id) REFERENCES sales.invoices(id) ON DELETE SET NULL;


--
-- Name: quotations quotations_created_by_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT quotations_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: quotations quotations_revised_from_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT quotations_revised_from_id_fkey FOREIGN KEY (revised_from_id) REFERENCES sales.quotations(id) ON DELETE SET NULL;


--
-- Name: recurring_invoice_template_lines recurring_invoice_template_lines_template_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.recurring_invoice_template_lines
    ADD CONSTRAINT recurring_invoice_template_lines_template_id_fkey FOREIGN KEY (template_id) REFERENCES sales.recurring_invoice_templates(id) ON DELETE CASCADE;


--
-- Name: recurring_invoice_templates recurring_invoice_templates_created_by_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.recurring_invoice_templates
    ADD CONSTRAINT recurring_invoice_templates_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: v_users_directory; Type: VIEW; Schema: core; Owner: postgres
--

CREATE OR REPLACE VIEW core.v_users_directory AS
SELECT
    u.id,
    COALESCE(ua.username, u.username) AS username,
    COALESCE(ua.external_subject, u.external_subject) AS external_subject,
    u.name,
    up.first_name,
    up.last_name,
    COALESCE(up.email, u.email) AS email,
    COALESCE(up.phone, u.phone) AS phone,
    COALESCE(up.address, u.address) AS address,
    COALESCE(up.city, u.city) AS city,
    COALESCE(up.country, u.country) AS country,
    up.avatar_path,
    u.is_active,
    u.access_scope,
    u.department_id,
    COALESCE(d.name, u.department) AS department_name,
    e.id AS employee_record_id,
    COALESCE(e.employee_code, u.employee_code) AS employee_code,
    COALESCE(e.start_date, u.start_date) AS start_date,
    e.end_date,
    COALESCE(e.employment_type, u.employment_type) AS employment_type,
    e.employment_status,
    GREATEST(ua.last_login_at, u.last_login_at) AS last_login_at,
    u.created_at,
    u.updated_at
FROM core.users u
LEFT JOIN core.user_accounts ua ON ua.user_id = u.id
LEFT JOIN core.user_profiles up ON up.user_id = u.id
LEFT JOIN core.employees e ON e.user_id = u.id
LEFT JOIN core.departments d ON d.id = u.department_id;


ALTER VIEW core.v_users_directory OWNER TO postgres;


--
-- PostgreSQL database dump complete
--

-- \unrestrict mQXOLZUtNeEYzqtmnZH4VQiD1FacaVlaz2dBhnAxq6D19MScTVf6sNSO6XOSl2Z

