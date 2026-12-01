--
-- PostgreSQL database dump
--

\restrict t4c9eFm3GinNZcNaDMHubuBWaF7tzRp7WqMEq8PkFKbCtmRSNvc2J7k7AHW4aLW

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
-- Name: stock_app; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA stock_app;


ALTER SCHEMA stock_app OWNER TO postgres;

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
-- Name: work_segment_type; Type: TYPE; Schema: hr; Owner: postgres
--

CREATE TYPE hr.work_segment_type AS ENUM (
    'work',
    'break'
);


ALTER TYPE hr.work_segment_type OWNER TO postgres;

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
-- Name: ledger_movement_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.ledger_movement_type AS ENUM (
    'receipt',
    'requisition',
    'return',
    'sale',
    'adjustment'
);


ALTER TYPE inventory.ledger_movement_type OWNER TO postgres;

--
-- Name: ledger_source_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.ledger_source_type AS ENUM (
    'lot',
    'requisition',
    'return',
    'sale',
    'adjustment'
);


ALTER TYPE inventory.ledger_source_type OWNER TO postgres;

--
-- Name: movement_reference_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.movement_reference_type AS ENUM (
    'manual',
    'purchase_receipt',
    'requisition',
    'adjustment',
    'transfer',
    'borrow',
    'sale'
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
-- Name: request_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.request_status AS ENUM (
    'draft',
    'pending',
    'approved',
    'rejected',
    'expired',
    'cancelled'
);


ALTER TYPE inventory.request_status OWNER TO postgres;

--
-- Name: reservation_source_type; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.reservation_source_type AS ENUM (
    'requisition',
    'sale',
    'adjustment'
);


ALTER TYPE inventory.reservation_source_type OWNER TO postgres;

--
-- Name: reservation_status; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.reservation_status AS ENUM (
    'active',
    'released',
    'consumed'
);


ALTER TYPE inventory.reservation_status OWNER TO postgres;

--
-- Name: return_policy; Type: TYPE; Schema: inventory; Owner: postgres
--

CREATE TYPE inventory.return_policy AS ENUM (
    'full',
    'partial',
    'none'
);


ALTER TYPE inventory.return_policy OWNER TO postgres;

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
-- Name: companies_touch_dependent_items(); Type: FUNCTION; Schema: core; Owner: postgres
--

CREATE FUNCTION core.companies_touch_dependent_items() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        IF NEW.barcode_letter IS DISTINCT FROM OLD.barcode_letter THEN
          UPDATE inventory.items SET updated_at = now() WHERE company_id = NEW.id;
        END IF;
        RETURN NEW;
      END; $$;


ALTER FUNCTION core.companies_touch_dependent_items() OWNER TO postgres;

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
    SET department_id = p_new_department_id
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
        v_date date := (NEW."timestamp" AT TIME ZONE 'UTC')::date;
      BEGIN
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
-- Name: block_mutation_of_approved_adjustment_line(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.block_mutation_of_approved_adjustment_line() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_status inventory.request_status;
      BEGIN
        SELECT status INTO v_status FROM inventory.stock_adjustments WHERE id = COALESCE(NEW.adjustment_id, OLD.adjustment_id);
        IF v_status = 'approved' THEN
          RAISE EXCEPTION 'Lines of an approved stock adjustment cannot be modified or deleted';
        END IF;
        RETURN COALESCE(NEW, OLD);
      END;
      $$;


ALTER FUNCTION inventory.block_mutation_of_approved_adjustment_line() OWNER TO postgres;

--
-- Name: block_mutation_of_approved_header(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.block_mutation_of_approved_header() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        IF OLD.status = 'approved' THEN
          RAISE EXCEPTION 'An approved % cannot be modified or deleted', TG_TABLE_NAME;
        END IF;
        RETURN COALESCE(NEW, OLD);
      END;
      $$;


ALTER FUNCTION inventory.block_mutation_of_approved_header() OWNER TO postgres;

--
-- Name: block_mutation_of_approved_requisition_line(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.block_mutation_of_approved_requisition_line() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_status inventory.request_status;
      BEGIN
        SELECT status INTO v_status FROM inventory.requisitions WHERE id = COALESCE(NEW.requisition_id, OLD.requisition_id);
        IF v_status = 'approved' THEN
          RAISE EXCEPTION 'Lines of an approved requisition cannot be modified or deleted';
        END IF;
        RETURN COALESCE(NEW, OLD);
      END;
      $$;


ALTER FUNCTION inventory.block_mutation_of_approved_requisition_line() OWNER TO postgres;

--
-- Name: block_mutation_of_approved_return_line(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.block_mutation_of_approved_return_line() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_status inventory.request_status;
      BEGIN
        SELECT status INTO v_status FROM inventory.returns WHERE id = COALESCE(NEW.return_id, OLD.return_id);
        IF v_status = 'approved' THEN
          RAISE EXCEPTION 'Lines of an approved return cannot be modified or deleted';
        END IF;
        RETURN COALESCE(NEW, OLD);
      END;
      $$;


ALTER FUNCTION inventory.block_mutation_of_approved_return_line() OWNER TO postgres;

--
-- Name: block_mutation_of_approved_sale_line(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.block_mutation_of_approved_sale_line() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_status inventory.request_status;
      BEGIN
        SELECT status INTO v_status FROM inventory.sales WHERE id = COALESCE(NEW.sale_id, OLD.sale_id);
        IF v_status = 'approved' THEN
          RAISE EXCEPTION 'Lines of an approved sale cannot be modified or deleted';
        END IF;
        RETURN COALESCE(NEW, OLD);
      END;
      $$;


ALTER FUNCTION inventory.block_mutation_of_approved_sale_line() OWNER TO postgres;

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
-- Name: fifo_reserve(uuid, numeric, inventory.reservation_source_type, uuid); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.fifo_reserve(p_part_id uuid, p_quantity numeric, p_source_type inventory.reservation_source_type, p_source_line_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_remaining numeric := p_quantity;
        v_lot record;
        v_take numeric;
      BEGIN
        FOR v_lot IN
          SELECT
            l.id AS lot_id,
            (COALESCE(lb.balance, 0) - COALESCE((
              SELECT SUM(sr.quantity) FROM inventory.stock_reservations sr
              WHERE sr.lot_id = l.id AND sr.status = 'active'
            ), 0)) AS lot_available
          FROM inventory.lots l
          JOIN inventory.lot_lines ll ON ll.lot_id = l.id AND ll.part_id = p_part_id
          LEFT JOIN inventory.part_lot_balances lb ON lb.lot_id = l.id AND lb.part_id = p_part_id
          GROUP BY l.id, l.received_at, lb.balance
          ORDER BY l.received_at ASC
        LOOP
          EXIT WHEN v_remaining <= 0;
          IF v_lot.lot_available <= 0 THEN
            CONTINUE;
          END IF;

          v_take := LEAST(v_remaining, v_lot.lot_available);
          INSERT INTO inventory.stock_reservations (source_type, source_line_id, part_id, lot_id, quantity)
          VALUES (p_source_type, p_source_line_id, p_part_id, v_lot.lot_id, v_take);
          v_remaining := v_remaining - v_take;
        END LOOP;

        IF v_remaining > 0 THEN
          RAISE EXCEPTION 'Insufficient available stock for part % -- short by %', p_part_id, v_remaining;
        END IF;
      END;
      $$;


ALTER FUNCTION inventory.fifo_reserve(p_part_id uuid, p_quantity numeric, p_source_type inventory.reservation_source_type, p_source_line_id uuid) OWNER TO postgres;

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
-- Name: items_log_price_change(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.items_log_price_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        IF NEW.unit_price IS DISTINCT FROM OLD.unit_price THEN
          IF NEW.updated_by IS NULL THEN
            RAISE EXCEPTION 'updated_by must be set when changing unit_price';
          END IF;
          INSERT INTO inventory.part_price_log (part_id, old_price, new_price, updated_by)
          VALUES (NEW.id, OLD.unit_price, NEW.unit_price, NEW.updated_by);
        END IF;
        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.items_log_price_change() OWNER TO postgres;

--
-- Name: items_normalize_part_code(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.items_normalize_part_code() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        NEW.part_code := UPPER(NEW.part_code);
        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.items_normalize_part_code() OWNER TO postgres;

--
-- Name: items_set_stock_code(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.items_set_stock_code() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_brand_abbr     text;
        v_category_code  text;
        v_company_letter text;
      BEGIN
        SELECT abbreviation INTO v_brand_abbr FROM inventory.brands WHERE id = NEW.brand_id;
        SELECT code INTO v_category_code FROM inventory.item_categories WHERE id = NEW.category_id;
        SELECT barcode_letter INTO v_company_letter FROM core.companies WHERE id = NEW.company_id;

        IF v_brand_abbr IS NULL OR v_category_code IS NULL OR v_company_letter IS NULL THEN
          RAISE EXCEPTION 'Cannot compute stock_code: brand, category and company must all resolve to a code/abbreviation/letter';
        END IF;

        NEW.stock_code := UPPER(v_brand_abbr) || v_category_code || UPPER(v_company_letter) || RIGHT(NEW.part_code, 5);
        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.items_set_stock_code() OWNER TO postgres;

--
-- Name: ledger_source_to_text(inventory.ledger_source_type); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.ledger_source_to_text(t inventory.ledger_source_type) RETURNS text
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    AS $$ SELECT t::text; $$;


ALTER FUNCTION inventory.ledger_source_to_text(t inventory.ledger_source_type) OWNER TO postgres;

--
-- Name: lot_lines_post_ledger(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.lot_lines_post_ledger() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_received_by uuid;
BEGIN
  -- หาก Application กำหนดให้บายพาส ให้ข้ามการ INSERT ซ้ำลง stock_ledger
  IF current_setting('stock_app.skip_lot_lines_trigger', true) = 'on' THEN
    RETURN NEW;
  END IF;

  SELECT received_by INTO v_received_by FROM inventory.lots WHERE id = NEW.lot_id;

  INSERT INTO inventory.stock_ledger (
    part_id, lot_id, movement_type, quantity,
    source_document_type, source_document_id, source_document_line_id, actor
  ) VALUES (
    NEW.part_id, NEW.lot_id, 'receipt', NEW.quantity,
    'lot', NEW.lot_id, NEW.id, v_received_by
  );
  RETURN NEW;
END;
$$;


ALTER FUNCTION inventory.lot_lines_post_ledger() OWNER TO postgres;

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
   LIMIT 1;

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
      SELECT * FROM inventory.purchase_receipt_lines WHERE receipt_id = NEW.id ORDER BY created_at, id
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
-- Name: reject_stock_ledger_mutation(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.reject_stock_ledger_mutation() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        RAISE EXCEPTION 'inventory.stock_ledger is insert-only -- % is not permitted', TG_OP;
      END;
      $$;


ALTER FUNCTION inventory.reject_stock_ledger_mutation() OWNER TO postgres;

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
-- Name: release_adjustment_reservations(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.release_adjustment_reservations() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  DELETE FROM inventory.stock_reservations
  WHERE source_type = 'adjustment' AND source_line_id = OLD.id;
  RETURN OLD;
END;
$$;


ALTER FUNCTION inventory.release_adjustment_reservations() OWNER TO postgres;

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
-- Name: requisition_lines_reserve(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.requisition_lines_reserve() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        PERFORM inventory.fifo_reserve(NEW.part_id, NEW.quantity, 'requisition', NEW.id);
        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.requisition_lines_reserve() OWNER TO postgres;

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
-- Name: requisitions_on_status_change(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.requisitions_on_status_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_res record;
      BEGIN
        IF NEW.status = OLD.status THEN
          RETURN NEW;
        END IF;

        IF NEW.status = 'approved' THEN
          IF now() > OLD.expires_at THEN
            RAISE EXCEPTION 'Cannot approve a requisition after its 24-hour expiry';
          END IF;

          FOR v_res IN
            SELECT sr.* FROM inventory.stock_reservations sr
            JOIN inventory.requisition_lines rl ON rl.id = sr.source_line_id
            WHERE rl.requisition_id = NEW.id AND sr.source_type = 'requisition' AND sr.status = 'active'
          LOOP
            INSERT INTO inventory.stock_ledger (
              part_id, lot_id, movement_type, quantity,
              source_document_type, source_document_id, source_document_line_id, actor
            ) VALUES (
              v_res.part_id, v_res.lot_id, 'requisition', -v_res.quantity,
              'requisition', NEW.id, v_res.source_line_id, NEW.reviewed_by
            );
            UPDATE inventory.stock_reservations SET status = 'consumed' WHERE id = v_res.id;
          END LOOP;
        ELSIF NEW.status IN ('rejected', 'expired') THEN
          UPDATE inventory.stock_reservations sr
          SET status = 'released'
          FROM inventory.requisition_lines rl
          WHERE rl.id = sr.source_line_id AND rl.requisition_id = NEW.id
            AND sr.source_type = 'requisition' AND sr.status = 'active';
        END IF;

        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.requisitions_on_status_change() OWNER TO postgres;

--
-- Name: return_lines_check_ownership(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.return_lines_check_ownership() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_returner uuid;
        v_requester uuid;
      BEGIN
        SELECT returned_by INTO v_returner FROM inventory.returns WHERE id = NEW.return_id;
        SELECT r.requested_by INTO v_requester
        FROM inventory.requisition_lines rl
        JOIN inventory.requisitions r ON r.id = rl.requisition_id
        WHERE rl.id = NEW.requisition_line_id;

        IF v_requester IS DISTINCT FROM v_returner THEN
          RAISE EXCEPTION 'A return can only include lines from the returner''s own requisitions';
        END IF;
        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.return_lines_check_ownership() OWNER TO postgres;

--
-- Name: returns_on_status_change(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.returns_on_status_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_line record;
        v_policy inventory.return_policy;
        v_requisitioned numeric;
        v_already_returned numeric;
        v_credit_lot_id uuid;
      BEGIN
        IF NEW.status = OLD.status THEN
          RETURN NEW;
        END IF;

        IF NEW.status = 'approved' THEN
          IF now() > OLD.expires_at THEN
            RAISE EXCEPTION 'Cannot approve a return after its 24-hour expiry';
          END IF;

          FOR v_line IN
            SELECT rtl.id, rtl.requisition_line_id, rtl.quantity, rl.part_id, rl.quantity AS requisition_quantity
            FROM inventory.return_lines rtl
            JOIN inventory.requisition_lines rl ON rl.id = rtl.requisition_line_id
            WHERE rtl.return_id = NEW.id
          LOOP
            SELECT return_policy INTO v_policy FROM inventory.items WHERE id = v_line.part_id;

            SELECT COALESCE(SUM(rtl2.quantity), 0) INTO v_already_returned
            FROM inventory.return_lines rtl2
            JOIN inventory.returns rt2 ON rt2.id = rtl2.return_id
            WHERE rtl2.requisition_line_id = v_line.requisition_line_id
              AND rt2.status = 'approved' AND rtl2.id <> v_line.id;

            IF v_policy = 'none' THEN
              RAISE EXCEPTION 'This part''s return policy does not allow returns';
            ELSIF v_policy = 'full' THEN
              IF v_already_returned > 0 OR v_line.quantity <> v_line.requisition_quantity THEN
                RAISE EXCEPTION 'This part must be returned in full, in one request';
              END IF;
            ELSE
              IF v_already_returned + v_line.quantity > v_line.requisition_quantity THEN
                RAISE EXCEPTION 'Returned quantity would exceed the quantity originally issued';
              END IF;
            END IF;

            SELECT sr.lot_id INTO v_credit_lot_id
            FROM inventory.stock_reservations sr
            WHERE sr.source_type = 'requisition' AND sr.source_line_id = v_line.requisition_line_id
            ORDER BY sr.created_at ASC
            LIMIT 1;

            INSERT INTO inventory.stock_ledger (
              part_id, lot_id, movement_type, quantity,
              source_document_type, source_document_id, source_document_line_id, actor
            ) VALUES (
              v_line.part_id, v_credit_lot_id, 'return', v_line.quantity,
              'return', NEW.id, v_line.id, NEW.reviewed_by
            );
          END LOOP;
        END IF;

        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.returns_on_status_change() OWNER TO postgres;

--
-- Name: sale_lines_reserve(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.sale_lines_reserve() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      BEGIN
        PERFORM inventory.fifo_reserve(NEW.part_id, NEW.quantity, 'sale', NEW.id);
        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.sale_lines_reserve() OWNER TO postgres;

--
-- Name: sales_on_status_change(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.sales_on_status_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_res record;
      BEGIN
        IF NEW.status = OLD.status THEN
          RETURN NEW;
        END IF;

        IF NEW.status = 'approved' THEN
          IF now() > OLD.expires_at THEN
            RAISE EXCEPTION 'Cannot approve a sale after its 24-hour expiry';
          END IF;

          FOR v_res IN
            SELECT sr.* FROM inventory.stock_reservations sr
            JOIN inventory.sale_lines sl ON sl.id = sr.source_line_id
            WHERE sl.sale_id = NEW.id AND sr.source_type = 'sale' AND sr.status = 'active'
          LOOP
            INSERT INTO inventory.stock_ledger (
              part_id, lot_id, movement_type, quantity,
              source_document_type, source_document_id, source_document_line_id, actor
            ) VALUES (
              v_res.part_id, v_res.lot_id, 'sale', -v_res.quantity,
              'sale', NEW.id, v_res.source_line_id, NEW.reviewed_by
            );
            UPDATE inventory.stock_reservations SET status = 'consumed' WHERE id = v_res.id;
          END LOOP;
        ELSIF NEW.status IN ('rejected', 'expired') THEN
          UPDATE inventory.stock_reservations sr
          SET status = 'released'
          FROM inventory.sale_lines sl
          WHERE sl.id = sr.source_line_id AND sl.sale_id = NEW.id
            AND sr.source_type = 'sale' AND sr.status = 'active';
        END IF;

        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.sales_on_status_change() OWNER TO postgres;

--
-- Name: stock_adjustment_lines_reserve(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_adjustment_lines_reserve() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_lot_available numeric;
  v_diff numeric;
BEGIN
  -- If quantity_before and quantity_after exist, delta is (quantity_before - quantity_after)
  IF NEW.quantity_before IS NOT NULL AND NEW.quantity_after IS NOT NULL THEN
    v_diff := NEW.quantity_before - NEW.quantity_after;
  ELSE
    v_diff := NEW.quantity;
  END IF;

  -- Only reserve stock when reducing stock (delta > 0)
  IF v_diff > 0 THEN
    SELECT (COALESCE(lb.balance, 0) - COALESCE((
      SELECT SUM(sr.quantity) FROM inventory.stock_reservations sr
      WHERE sr.lot_id = NEW.lot_id AND sr.status = 'active'
    ), 0))
    INTO v_lot_available
    FROM inventory.part_lot_balances lb
    WHERE lb.lot_id = NEW.lot_id AND lb.part_id = NEW.part_id;

    IF COALESCE(v_lot_available, 0) < v_diff THEN
      RAISE EXCEPTION 'Insufficient available stock for part % in lot % -- requested %, available %',
        NEW.part_id, NEW.lot_id, v_diff, COALESCE(v_lot_available, 0);
    END IF;

    INSERT INTO inventory.stock_reservations (source_type, source_line_id, part_id, lot_id, quantity)
    VALUES ('adjustment', NEW.id, NEW.part_id, NEW.lot_id, v_diff);
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION inventory.stock_adjustment_lines_reserve() OWNER TO postgres;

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
       ORDER BY created_at, id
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
-- Name: stock_adjustments_on_status_change(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.stock_adjustments_on_status_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
      DECLARE
        v_res record;
      BEGIN
        IF NEW.status = OLD.status THEN
          RETURN NEW;
        END IF;

        IF NEW.status = 'approved' THEN
          IF now() > OLD.expires_at THEN
            RAISE EXCEPTION 'Cannot approve a stock adjustment after its 24-hour expiry';
          END IF;

          FOR v_res IN
            SELECT sr.* FROM inventory.stock_reservations sr
            JOIN inventory.stock_adjustment_lines sal ON sal.id = sr.source_line_id
            WHERE sal.adjustment_id = NEW.id AND sr.source_type = 'adjustment' AND sr.status = 'active'
          LOOP
            INSERT INTO inventory.stock_ledger (
              part_id, lot_id, movement_type, quantity,
              source_document_type, source_document_id, source_document_line_id, actor
            ) VALUES (
              v_res.part_id, v_res.lot_id, 'adjustment', -v_res.quantity,
              'adjustment', NEW.id, v_res.source_line_id, NEW.reviewed_by
            );
            UPDATE inventory.stock_reservations SET status = 'consumed' WHERE id = v_res.id;
          END LOOP;
        ELSIF NEW.status IN ('rejected', 'expired') THEN
          UPDATE inventory.stock_reservations sr
          SET status = 'released'
          FROM inventory.stock_adjustment_lines sal
          WHERE sal.id = sr.source_line_id AND sal.adjustment_id = NEW.id
            AND sr.source_type = 'adjustment' AND sr.status = 'active';
        END IF;

        RETURN NEW;
      END;
      $$;


ALTER FUNCTION inventory.stock_adjustments_on_status_change() OWNER TO postgres;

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
      SELECT * FROM inventory.stock_disposal_lines WHERE disposal_id = NEW.id ORDER BY created_at, id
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
  IF NEW.lot_id IS NOT NULL THEN
    INSERT INTO inventory.stock_balances (item_id, warehouse_id, lot_id, quantity_reserved, last_updated)
    VALUES (NEW.item_id, NEW.warehouse_id, NEW.lot_id, NEW.quantity, now())
    ON CONFLICT (item_id, warehouse_id, lot_id) WHERE (lot_id IS NOT NULL)
    DO UPDATE SET quantity_reserved = inventory.stock_balances.quantity_reserved + NEW.quantity,
                  last_updated = now();
  ELSE
    INSERT INTO inventory.stock_balances (item_id, warehouse_id, lot_id, quantity_reserved, last_updated)
    VALUES (NEW.item_id, NEW.warehouse_id, NULL, NEW.quantity, now())
    ON CONFLICT (item_id, warehouse_id) WHERE (lot_id IS NULL)
    DO UPDATE SET quantity_reserved = inventory.stock_balances.quantity_reserved + NEW.quantity,
                  last_updated = now();
  END IF;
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
    FOR v_line IN SELECT * FROM inventory.stock_transfer_lines WHERE transfer_id = NEW.id LOOP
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
    FOR v_line IN SELECT * FROM inventory.stock_transfer_lines WHERE transfer_id = NEW.id LOOP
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
    FOR v_line IN SELECT * FROM inventory.stock_transfer_lines WHERE transfer_id = NEW.id LOOP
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
       WHERE supplier_return_id = NEW.id ORDER BY created_at, id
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
-- Name: sync_adjustment_created_by(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.sync_adjustment_created_by() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.adjusted_by IS NOT NULL AND NEW.created_by IS NULL THEN
    NEW.created_by := NEW.adjusted_by;
  ELSIF NEW.created_by IS NOT NULL AND NEW.adjusted_by IS NULL THEN
    NEW.adjusted_by := NEW.created_by;
  END IF;
  IF NEW.adjustment_no IS NULL THEN
    NEW.adjustment_no := 'ADJ-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || SUBSTRING(NEW.id::text, 1, 8);
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION inventory.sync_adjustment_created_by() OWNER TO postgres;

--
-- Name: sync_adjustment_line_part_id(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.sync_adjustment_line_part_id() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.item_id IS NOT NULL AND NEW.part_id IS NULL THEN
    NEW.part_id := NEW.item_id;
  ELSIF NEW.part_id IS NOT NULL AND NEW.item_id IS NULL THEN
    NEW.item_id := NEW.part_id;
  END IF;

  IF NEW.lot_id IS NULL THEN
    SELECT id INTO NEW.lot_id FROM inventory.lots WHERE lot_no = 'DEFAULT' LIMIT 1;
    IF NEW.lot_id IS NULL THEN
      NEW.lot_id := '00000000-0000-4000-8000-000000000009'::uuid;
    END IF;
  END IF;

  IF NEW.quantity IS NULL THEN
    NEW.quantity := ABS(COALESCE(NEW.quantity_after, 0) - COALESCE(NEW.quantity_before, 0));
    IF NEW.quantity = 0 THEN
      NEW.quantity := 1;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION inventory.sync_adjustment_line_part_id() OWNER TO postgres;

--
-- Name: sync_items_compat_cols(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.sync_items_compat_cols() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_default_brand uuid;
  v_default_comp uuid;
BEGIN
  IF NEW.description IS NULL AND NEW.part_name IS NOT NULL THEN
    NEW.description := NEW.part_name;
  ELSIF NEW.part_name IS NULL AND NEW.description IS NOT NULL THEN
    NEW.part_name := NEW.description;
  ELSIF NEW.part_name IS NOT NULL AND NEW.description IS NOT NULL THEN
    IF NEW.description = '' THEN NEW.description := NEW.part_name; END IF;
  END IF;

  IF NEW.part_code IS NULL AND NEW.part_no IS NOT NULL THEN
    NEW.part_code := UPPER(REGEXP_REPLACE(NEW.part_no, '[^A-Za-z0-9\-]', '-', 'g'));
  ELSIF NEW.part_no IS NULL AND NEW.part_code IS NOT NULL THEN
    NEW.part_no := NEW.part_code;
  END IF;

  IF NEW.stock_code IS NULL AND NEW.barcode IS NOT NULL THEN
    NEW.stock_code := NEW.barcode;
  ELSIF NEW.barcode IS NULL AND NEW.stock_code IS NOT NULL THEN
    NEW.barcode := NEW.stock_code;
  ELSIF NEW.stock_code IS NULL AND NEW.barcode IS NULL THEN
    NEW.stock_code := COALESCE(NEW.part_code, 'SKU-' || substr(md5(random()::text), 1, 8));
    NEW.barcode := NEW.stock_code;
  END IF;

  IF NEW.unit_price IS NULL AND NEW.unit_sell_price IS NOT NULL THEN
    NEW.unit_price := NEW.unit_sell_price;
  ELSIF NEW.unit_sell_price IS NULL AND NEW.unit_price IS NOT NULL THEN
    NEW.unit_sell_price := NEW.unit_price;
  ELSIF NEW.unit_price IS NULL AND NEW.unit_sell_price IS NULL THEN
    NEW.unit_price := 0;
    NEW.unit_sell_price := 0;
  END IF;

  IF NEW.brand_id IS NULL THEN
    SELECT id INTO v_default_brand FROM inventory.brands ORDER BY name ASC LIMIT 1;
    NEW.brand_id := v_default_brand;
  END IF;

  IF NEW.company_id IS NULL THEN
    SELECT id INTO v_default_comp FROM core.companies LIMIT 1;
    NEW.company_id := v_default_comp;
  END IF;

  IF NEW.return_policy IS NULL THEN
    NEW.return_policy := 'none'::inventory.return_policy;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION inventory.sync_items_compat_cols() OWNER TO postgres;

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

  -- warehouse level (carries quantity_reserved too)
  IF NEW.lot_id IS NOT NULL THEN
    UPDATE inventory.stock_balances
       SET quantity_on_hand = quantity_on_hand + NEW.quantity, last_updated = now()
     WHERE item_id = NEW.item_id AND warehouse_id = NEW.warehouse_id AND lot_id = NEW.lot_id;
    IF NOT FOUND THEN
      INSERT INTO inventory.stock_balances (item_id, warehouse_id, lot_id, quantity_on_hand, last_updated)
      VALUES (NEW.item_id, NEW.warehouse_id, NEW.lot_id, NEW.quantity, now())
      ON CONFLICT (item_id, warehouse_id, lot_id) WHERE (lot_id IS NOT NULL)
      DO UPDATE SET quantity_on_hand = inventory.stock_balances.quantity_on_hand + NEW.quantity,
                    last_updated = now();
    END IF;
  ELSE
    UPDATE inventory.stock_balances
       SET quantity_on_hand = quantity_on_hand + NEW.quantity, last_updated = now()
     WHERE item_id = NEW.item_id AND warehouse_id = NEW.warehouse_id AND lot_id IS NULL;
    IF NOT FOUND THEN
      INSERT INTO inventory.stock_balances (item_id, warehouse_id, lot_id, quantity_on_hand, last_updated)
      VALUES (NEW.item_id, NEW.warehouse_id, NULL, NEW.quantity, now())
      ON CONFLICT (item_id, warehouse_id) WHERE (lot_id IS NULL)
      DO UPDATE SET quantity_on_hand = inventory.stock_balances.quantity_on_hand + NEW.quantity,
                    last_updated = now();
    END IF;
  END IF;

  -- location level
  IF NEW.lot_id IS NOT NULL THEN
    UPDATE inventory.stock_location_balances
       SET quantity_on_hand = quantity_on_hand + NEW.quantity, last_updated = now()
     WHERE item_id = NEW.item_id AND warehouse_id = NEW.warehouse_id
       AND location_id = NEW.location_id AND lot_id = NEW.lot_id;
  ELSE
    UPDATE inventory.stock_location_balances
       SET quantity_on_hand = quantity_on_hand + NEW.quantity, last_updated = now()
     WHERE item_id = NEW.item_id AND warehouse_id = NEW.warehouse_id
       AND location_id = NEW.location_id AND lot_id IS NULL;
  END IF;
  IF NOT FOUND THEN
    INSERT INTO inventory.stock_location_balances
           (item_id, warehouse_id, location_id, lot_id, quantity_on_hand, last_updated)
    VALUES (NEW.item_id, NEW.warehouse_id, NEW.location_id, NEW.lot_id, NEW.quantity, now())
    ON CONFLICT ON CONSTRAINT uq_stock_location_balances_key
    DO UPDATE SET quantity_on_hand = inventory.stock_location_balances.quantity_on_hand + NEW.quantity,
                  last_updated = now();
  END IF;

  RETURN NEW;
END; $$;


ALTER FUNCTION inventory.sync_stock_balance() OWNER TO postgres;

--
-- Name: sync_stock_ledger_compat_cols(); Type: FUNCTION; Schema: inventory; Owner: postgres
--

CREATE FUNCTION inventory.sync_stock_ledger_compat_cols() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_default_wh uuid;
BEGIN
  IF NEW.part_id IS NULL AND NEW.item_id IS NOT NULL THEN
    NEW.part_id := NEW.item_id;
  ELSIF NEW.item_id IS NULL AND NEW.part_id IS NOT NULL THEN
    NEW.item_id := NEW.part_id;
  END IF;

  IF NEW.actor IS NULL AND NEW.performed_by IS NOT NULL THEN
    NEW.actor := NEW.performed_by;
  ELSIF NEW.performed_by IS NULL AND NEW.actor IS NOT NULL THEN
    NEW.performed_by := NEW.actor;
  END IF;

  IF NEW.warehouse_id IS NULL THEN
    SELECT id INTO v_default_wh FROM inventory.warehouses ORDER BY is_default DESC, created_at LIMIT 1;
    NEW.warehouse_id := v_default_wh;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION inventory.sync_stock_ledger_compat_cols() OWNER TO postgres;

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
              'issue',
              -issued_delta,
              NEW.unit_cost,
              'job_part',
              NEW.id,
              NEW.issued_by,
              NEW.work_order_id
            );
        END IF;

        IF returned_delta > 0 THEN
          INSERT INTO inventory.stock_ledger
            (
              item_id,
              warehouse_id,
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
              'return',
              returned_delta,
              NEW.unit_cost,
              'job_part',
              NEW.id,
              NEW.issued_by,
              NEW.work_order_id
            );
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

CREATE FUNCTION sales.recompute_quotation_subtotal(p_id uuid) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE sales.quotations
  SET subtotal = COALESCE(parts_subtotal, 0)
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

--
-- Name: approve_stock_adjustment(uuid, uuid); Type: FUNCTION; Schema: stock_app; Owner: stock_adjuster
--

CREATE FUNCTION stock_app.approve_stock_adjustment(p_adjustment_id uuid, p_approved_by uuid) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog', 'stock_app', 'inventory'
    AS $$
DECLARE
  v_item_id uuid;
  v_updated_id uuid;
  v_line record;
BEGIN
  -- ตรวจสอบว่ามีรายการในใบปรับยอดหรือไม่ หากไม่มีให้ส่ง Error รหัส IV004
  IF NOT EXISTS (SELECT 1 FROM inventory.stock_adjustment_lines WHERE adjustment_id = p_adjustment_id) THEN
    RAISE EXCEPTION 'stock_adjustment % has no lines', p_adjustment_id USING ERRCODE = 'IV004';
  END IF;

  -- ล็อกระดับ Transaction ด้วย Advisory Lock ตามแต่ละสินค้า เพื่อป้องกันการ Approve ชนกัน
  FOR v_item_id IN
    SELECT DISTINCT line.item_id
    FROM inventory.stock_adjustment_lines AS line
    WHERE line.adjustment_id = p_adjustment_id
    ORDER BY line.item_id
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('stock-adjustment:' || v_item_id::text, 0)
    );
  END LOOP;

  -- อัปเดตสถานะเป็น approved
  UPDATE inventory.stock_adjustments
  SET status = 'approved',
      approved_by = p_approved_by,
      reviewed_by = p_approved_by,
      approved_at = now(),
      reviewed_at = now()
  WHERE id = p_adjustment_id
    AND status IN ('draft', 'pending')
  RETURNING id INTO v_updated_id;

  IF v_updated_id IS NOT NULL THEN
    -- บันทึกรายการเคลื่อนไหวเข้า stock_ledger ตามส่วนต่าง (difference) เพื่อให้ trigger sync ยอดคงเหลืออัตโนมัติ
    FOR v_line IN
      SELECT * FROM inventory.stock_adjustment_lines
      WHERE adjustment_id = p_adjustment_id
    LOOP
      IF v_line.difference IS NOT NULL AND v_line.difference <> 0 THEN
        INSERT INTO inventory.stock_ledger (
          part_id, warehouse_id, lot_id, movement_type, quantity,
          source_document_type, source_document_id, source_document_line_id, actor, notes, created_at
        ) VALUES (
          v_line.item_id, v_line.warehouse_id, v_line.lot_id, 'adjustment'::inventory.ledger_movement_type, v_line.difference,
          'adjustment'::inventory.ledger_source_type, p_adjustment_id, v_line.id, p_approved_by, 'Stock Adjustment Approval', now()
        );
      END IF;
    END LOOP;
  END IF;

  RETURN v_updated_id IS NOT NULL;
END;
$$;


ALTER FUNCTION stock_app.approve_stock_adjustment(p_adjustment_id uuid, p_approved_by uuid) OWNER TO stock_adjuster;

--
-- Name: record_stock_movement(uuid, uuid, uuid, uuid, inventory.movement_type, numeric, numeric, inventory.movement_reference_type, uuid, text); Type: FUNCTION; Schema: stock_app; Owner: postgres
--

CREATE FUNCTION stock_app.record_stock_movement(p_movement_id uuid, p_item_id uuid, p_warehouse_id uuid, p_location_id uuid, p_movement_type inventory.movement_type, p_quantity numeric, p_unit_cost numeric, p_reference_type inventory.movement_reference_type, p_user_id uuid, p_notes text) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
BEGIN
  RETURN stock_app.record_stock_movement(
    p_movement_id, p_item_id, p_warehouse_id, p_location_id,
    p_movement_type, p_quantity, p_unit_cost, p_reference_type,
    p_user_id, p_notes, NULL::uuid
  );
END;
$$;


ALTER FUNCTION stock_app.record_stock_movement(p_movement_id uuid, p_item_id uuid, p_warehouse_id uuid, p_location_id uuid, p_movement_type inventory.movement_type, p_quantity numeric, p_unit_cost numeric, p_reference_type inventory.movement_reference_type, p_user_id uuid, p_notes text) OWNER TO postgres;

--
-- Name: record_stock_movement(uuid, uuid, uuid, uuid, inventory.movement_type, numeric, numeric, inventory.movement_reference_type, uuid, text, uuid); Type: FUNCTION; Schema: stock_app; Owner: postgres
--

CREATE FUNCTION stock_app.record_stock_movement(p_movement_id uuid, p_item_id uuid, p_warehouse_id uuid, p_location_id uuid, p_movement_type inventory.movement_type, p_quantity numeric, p_unit_cost numeric, p_reference_type inventory.movement_reference_type, p_user_id uuid, p_notes text, p_lot_id uuid) RETURNS uuid
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
DECLARE
  v_lot_id uuid;
  v_movement_type inventory.ledger_movement_type;
  v_source_type inventory.ledger_source_type;
BEGIN
  -- กำหนด Lot ID: หากส่งมาให้ใช้ตามที่ส่ง หากไม่ส่งให้ดึง Lot เริ่มต้น
  IF p_lot_id IS NOT NULL THEN
    v_lot_id := p_lot_id;
  ELSE
    SELECT id INTO v_lot_id FROM inventory.lots WHERE lot_no = 'DEFAULT' LIMIT 1;
    IF v_lot_id IS NULL THEN
      SELECT id INTO v_lot_id FROM inventory.lots ORDER BY created_at LIMIT 1;
    END IF;
    IF v_lot_id IS NULL THEN
      INSERT INTO inventory.lots (id, lot_no, received_by, po_number, note)
      VALUES ('e0000000-0000-4000-8000-000000000009'::uuid, 'DEFAULT', p_user_id, 'DEFAULT', 'Default lot for app movements')
      ON CONFLICT DO NOTHING;
      v_lot_id := 'e0000000-0000-4000-8000-000000000009'::uuid;
    END IF;
  END IF;

  -- แมป Movement Type ให้เข้ากับ Enum ของ Schema 42/48
  IF p_movement_type::text = 'receipt' THEN
    v_movement_type := 'receipt'::inventory.ledger_movement_type;
    v_source_type := 'lot'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'issue' THEN
    v_movement_type := 'requisition'::inventory.ledger_movement_type;
    v_source_type := 'requisition'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'return' THEN
    v_movement_type := 'return'::inventory.ledger_movement_type;
    v_source_type := 'return'::inventory.ledger_source_type;
  ELSIF p_movement_type::text = 'sale' THEN
    v_movement_type := 'sale'::inventory.ledger_movement_type;
    v_source_type := 'sale'::inventory.ledger_source_type;
  ELSE
    v_movement_type := 'adjustment'::inventory.ledger_movement_type;
    v_source_type := 'adjustment'::inventory.ledger_source_type;
  END IF;

  -- บันทึกลงตาราง stock_ledger
  INSERT INTO inventory.stock_ledger (
    id,
    part_id,
    lot_id,
    warehouse_id,
    movement_type,
    quantity,
    source_document_type,
    source_document_id,
    source_document_line_id,
    notes,
    actor,
    created_at
  ) VALUES (
    COALESCE(p_movement_id, gen_random_uuid()),
    p_item_id,
    v_lot_id,
    p_warehouse_id,
    v_movement_type,
    p_quantity,
    v_source_type,
    COALESCE(p_movement_id, gen_random_uuid()),
    COALESCE(p_movement_id, gen_random_uuid()),
    p_notes,
    p_user_id,
    NOW()
  );

  RETURN p_movement_id;
END;
$$;


ALTER FUNCTION stock_app.record_stock_movement(p_movement_id uuid, p_item_id uuid, p_warehouse_id uuid, p_location_id uuid, p_movement_type inventory.movement_type, p_quantity numeric, p_unit_cost numeric, p_reference_type inventory.movement_reference_type, p_user_id uuid, p_notes text, p_lot_id uuid) OWNER TO postgres;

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
-- Name: companies; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.companies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code text NOT NULL,
    barcode_letter character(1) NOT NULL,
    name text NOT NULL,
    tax_id text,
    address text,
    head_office text,
    tel text,
    email text,
    website text,
    description text,
    logo_url character varying(255),
    image_url character varying(255),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.companies OWNER TO postgres;

--
-- Name: company_bank_accounts; Type: TABLE; Schema: core; Owner: postgres
--

CREATE TABLE core.company_bank_accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    company_id uuid NOT NULL,
    bank_name text NOT NULL,
    branch text,
    bank_address text,
    account_name text NOT NULL,
    account_no text NOT NULL,
    swift text,
    account_type text,
    is_default boolean DEFAULT false NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE core.company_bank_accounts OWNER TO postgres;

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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    company_id uuid NOT NULL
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    salary numeric(10,3)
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
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    access_scope core.user_access_scope,
    sessions_invalidated_at timestamp with time zone
);


ALTER TABLE core.user_accounts OWNER TO postgres;

--
-- Name: COLUMN user_accounts.sessions_invalidated_at; Type: COMMENT; Schema: core; Owner: postgres
--

COMMENT ON COLUMN core.user_accounts.sessions_invalidated_at IS 'Set to now() on logout and on deactivation. Any JWT whose iat claim predates this timestamp is treated as revoked. NULL means no explicit invalidation.';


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
    name text,
    profile text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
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
-- Name: work_session_segments; Type: TABLE; Schema: hr; Owner: postgres
--

CREATE TABLE hr.work_session_segments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    work_session_id uuid NOT NULL,
    user_id uuid NOT NULL,
    segment_type hr.work_segment_type NOT NULL,
    started_at timestamp with time zone NOT NULL,
    ended_at timestamp with time zone,
    duration_minutes numeric(8,2) GENERATED ALWAYS AS (
CASE
    WHEN (ended_at IS NULL) THEN NULL::numeric
    ELSE (EXTRACT(epoch FROM (ended_at - started_at)) / 60.0)
END) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    CONSTRAINT chk_segment_end_after_start CHECK (((ended_at IS NULL) OR (ended_at > started_at)))
);


ALTER TABLE hr.work_session_segments OWNER TO postgres;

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
-- Name: item_categories; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.item_categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    parent_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    code text NOT NULL,
    abbreviation text NOT NULL
);


ALTER TABLE inventory.item_categories OWNER TO postgres;

--
-- Name: items; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    description text CONSTRAINT items_part_name_not_null NOT NULL,
    part_code text NOT NULL,
    stock_code text NOT NULL,
    unit_price numeric(14,2) CONSTRAINT items_unit_sell_price_not_null NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL,
    company_id uuid NOT NULL,
    category_id uuid NOT NULL,
    unit_id uuid NOT NULL,
    brand_id uuid NOT NULL,
    return_policy inventory.return_policy DEFAULT 'none'::inventory.return_policy NOT NULL,
    image_path text,
    updated_by uuid,
    part_name text,
    part_no text,
    barcode text,
    item_type text DEFAULT 'part'::text,
    unit_cost numeric(14,2) DEFAULT 0,
    unit_sell_price numeric(14,2),
    reorder_point numeric(12,3) DEFAULT 5,
    is_active boolean DEFAULT true,
    equivalent_group_id uuid,
    tracking_type text DEFAULT 'none'::text,
    CONSTRAINT chk_items_part_code_format CHECK ((part_code ~ '^[A-Z0-9\-]+$'::text))
);


ALTER TABLE inventory.items OWNER TO postgres;

--
-- Name: lot_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.lot_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    lot_id uuid NOT NULL,
    part_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    cost_per_unit numeric(14,2) NOT NULL,
    selling_price_snapshot numeric(14,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT lot_lines_cost_per_unit_check CHECK ((cost_per_unit >= (0)::numeric)),
    CONSTRAINT lot_lines_quantity_check CHECK ((quantity > (0)::numeric)),
    CONSTRAINT lot_lines_selling_price_snapshot_check CHECK ((selling_price_snapshot >= (0)::numeric))
);


ALTER TABLE inventory.lot_lines OWNER TO postgres;

--
-- Name: lot_no_seq; Type: SEQUENCE; Schema: inventory; Owner: postgres
--

CREATE SEQUENCE inventory.lot_no_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE inventory.lot_no_seq OWNER TO postgres;

--
-- Name: lots; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.lots (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    lot_no text DEFAULT ('LOT-'::text || lpad((nextval('inventory.lot_no_seq'::regclass))::text, 6, '0'::text)) NOT NULL,
    received_by uuid NOT NULL,
    received_at timestamp with time zone DEFAULT now() NOT NULL,
    note text,
    image_path text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    po_number text NOT NULL,
    supplier_id uuid,
    updated_by uuid,
    updated_at timestamp with time zone
);


ALTER TABLE inventory.lots OWNER TO postgres;

--
-- Name: stock_ledger; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_ledger (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    part_id uuid NOT NULL,
    lot_id uuid NOT NULL,
    movement_type inventory.ledger_movement_type NOT NULL,
    quantity numeric(12,3) NOT NULL,
    source_document_type inventory.ledger_source_type NOT NULL,
    source_document_id uuid NOT NULL,
    source_document_line_id uuid NOT NULL,
    actor uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    item_id uuid GENERATED ALWAYS AS (part_id) STORED,
    performed_by uuid GENERATED ALWAYS AS (actor) STORED,
    created_by uuid GENERATED ALWAYS AS (actor) STORED,
    reference_id uuid GENERATED ALWAYS AS (source_document_id) STORED,
    reference_type text GENERATED ALWAYS AS (inventory.ledger_source_to_text(source_document_type)) STORED,
    notes text,
    warehouse_id uuid DEFAULT '00000000-0000-0000-0000-000000000001'::uuid,
    CONSTRAINT stock_ledger_quantity_check CHECK ((quantity <> (0)::numeric))
);


ALTER TABLE inventory.stock_ledger OWNER TO postgres;

--
-- Name: part_balances; Type: VIEW; Schema: inventory; Owner: postgres
--

CREATE VIEW inventory.part_balances AS
 SELECT part_id,
    (sum(quantity))::numeric(12,3) AS balance
   FROM inventory.stock_ledger
  GROUP BY part_id;


ALTER VIEW inventory.part_balances OWNER TO postgres;

--
-- Name: stock_reservations; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_reservations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    source_type inventory.reservation_source_type NOT NULL,
    source_line_id uuid NOT NULL,
    part_id uuid NOT NULL,
    lot_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    status inventory.reservation_status DEFAULT 'active'::inventory.reservation_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT stock_reservations_quantity_check CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.stock_reservations OWNER TO postgres;

--
-- Name: part_balances_available; Type: VIEW; Schema: inventory; Owner: postgres
--

CREATE VIEW inventory.part_balances_available AS
 SELECT b.part_id,
    b.balance,
    (COALESCE(r.reserved, (0)::numeric))::numeric(12,3) AS reserved,
    ((b.balance - COALESCE(r.reserved, (0)::numeric)))::numeric(12,3) AS available
   FROM (inventory.part_balances b
     LEFT JOIN ( SELECT stock_reservations.part_id,
            sum(stock_reservations.quantity) AS reserved
           FROM inventory.stock_reservations
          WHERE (stock_reservations.status = 'active'::inventory.reservation_status)
          GROUP BY stock_reservations.part_id) r ON ((r.part_id = b.part_id)));


ALTER VIEW inventory.part_balances_available OWNER TO postgres;

--
-- Name: part_lot_balances; Type: VIEW; Schema: inventory; Owner: postgres
--

CREATE VIEW inventory.part_lot_balances AS
 SELECT part_id,
    lot_id,
    (sum(quantity))::numeric(12,3) AS balance
   FROM inventory.stock_ledger
  GROUP BY part_id, lot_id;


ALTER VIEW inventory.part_lot_balances OWNER TO postgres;

--
-- Name: part_price_log; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.part_price_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    part_id uuid NOT NULL,
    old_price numeric(14,2) NOT NULL,
    new_price numeric(14,2) NOT NULL,
    updated_by uuid NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE inventory.part_price_log OWNER TO postgres;

--
-- Name: requisition_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.requisition_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requisition_id uuid NOT NULL,
    part_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit_price_snapshot numeric(14,2) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT requisition_lines_quantity_check CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.requisition_lines OWNER TO postgres;

--
-- Name: requisitions; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.requisitions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requested_by uuid NOT NULL,
    status inventory.request_status DEFAULT 'pending'::inventory.request_status NOT NULL,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    evidence_image_path text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '24:00:00'::interval) NOT NULL
);


ALTER TABLE inventory.requisitions OWNER TO postgres;

--
-- Name: return_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.return_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    return_id uuid NOT NULL,
    requisition_line_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT return_lines_quantity_check CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.return_lines OWNER TO postgres;

--
-- Name: returns; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.returns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    returned_by uuid NOT NULL,
    status inventory.request_status DEFAULT 'pending'::inventory.request_status NOT NULL,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    evidence_image_path text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '24:00:00'::interval) NOT NULL
);


ALTER TABLE inventory.returns OWNER TO postgres;

--
-- Name: sale_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.sale_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    sale_id uuid NOT NULL,
    part_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    original_price numeric(14,2) NOT NULL,
    sold_price numeric(14,2) NOT NULL,
    line_total numeric(14,2) GENERATED ALWAYS AS ((quantity * sold_price)) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT sale_lines_quantity_check CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.sale_lines OWNER TO postgres;

--
-- Name: sales; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.sales (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_by uuid NOT NULL,
    customer_name text NOT NULL,
    vessel_name text,
    status inventory.request_status DEFAULT 'pending'::inventory.request_status NOT NULL,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    evidence_image_path text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '24:00:00'::interval) NOT NULL
);


ALTER TABLE inventory.sales OWNER TO postgres;

--
-- Name: stock_adjustment_lines; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_adjustment_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    adjustment_id uuid NOT NULL,
    lot_id uuid NOT NULL,
    part_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    item_id uuid,
    location_id uuid,
    quantity_before numeric(12,3) DEFAULT 0,
    quantity_after numeric(12,3) DEFAULT 0,
    reason text,
    warehouse_id uuid,
    item_unit_id uuid,
    difference numeric(12,3) GENERATED ALWAYS AS ((COALESCE(quantity_after, (0)::numeric) - COALESCE(quantity_before, (0)::numeric))) STORED,
    CONSTRAINT stock_adjustment_lines_quantity_check CHECK ((quantity > (0)::numeric))
);


ALTER TABLE inventory.stock_adjustment_lines OWNER TO postgres;

--
-- Name: stock_adjustments; Type: TABLE; Schema: inventory; Owner: postgres
--

CREATE TABLE inventory.stock_adjustments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    created_by uuid NOT NULL,
    status inventory.request_status DEFAULT 'draft'::inventory.request_status NOT NULL,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    reason text NOT NULL,
    evidence_image_path text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '24:00:00'::interval) NOT NULL,
    adjustment_no text,
    warehouse_id uuid,
    adjusted_by uuid,
    approved_by uuid,
    approved_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE inventory.stock_adjustments OWNER TO postgres;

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
-- Name: stock_balances; Type: VIEW; Schema: inventory; Owner: postgres
--

CREATE VIEW inventory.stock_balances AS
 SELECT b.part_id AS item_id,
    COALESCE(w.id, '00000000-0000-0000-0000-000000000001'::uuid) AS warehouse_id,
    '00000000-0000-0000-0000-000000000000'::uuid AS lot_id,
    b.balance AS quantity_on_hand,
    b.reserved AS quantity_reserved,
    b.available AS quantity_available,
    now() AS last_updated
   FROM (inventory.part_balances_available b
     CROSS JOIN ( SELECT warehouses.id
           FROM inventory.warehouses
          ORDER BY warehouses.is_default DESC, warehouses.created_at
         LIMIT 1) w);


ALTER VIEW inventory.stock_balances OWNER TO postgres;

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
-- Name: stock_location_balances; Type: VIEW; Schema: inventory; Owner: postgres
--

CREATE VIEW inventory.stock_location_balances AS
 SELECT b.part_id AS item_id,
    w.id AS warehouse_id,
    COALESCE(loc.id, '00000000-0000-0000-0000-000000000001'::uuid) AS location_id,
    b.balance AS quantity_on_hand,
    b.reserved AS quantity_reserved,
    b.available AS quantity_available,
    COALESCE(( SELECT lots.id
           FROM inventory.lots
          ORDER BY lots.created_at
         LIMIT 1), 'e0000000-0000-4000-8000-000000000009'::uuid) AS lot_id,
    now() AS last_updated
   FROM ((inventory.part_balances_available b
     CROSS JOIN ( SELECT warehouses.id
           FROM inventory.warehouses
          ORDER BY warehouses.is_default DESC, warehouses.created_at
         LIMIT 1) w)
     LEFT JOIN ( SELECT warehouse_locations.id,
            warehouse_locations.warehouse_id
           FROM inventory.warehouse_locations
          ORDER BY warehouse_locations.is_default DESC, warehouse_locations.created_at
         LIMIT 1) loc ON ((loc.warehouse_id = w.id)));


ALTER VIEW inventory.stock_location_balances OWNER TO postgres;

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
    work_session_id uuid,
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
-- Name: work_order_number_seq; Type: SEQUENCE; Schema: operations; Owner: postgres
--

CREATE SEQUENCE operations.work_order_number_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE operations.work_order_number_seq OWNER TO postgres;

--
-- Name: work_orders; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.work_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    number text DEFAULT ('WO-'::text || lpad((nextval('operations.work_order_number_seq'::regclass))::text, 6, '0'::text)) NOT NULL,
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
    work_type_id uuid,
    CONSTRAINT chk_work_orders_completed_after_schedule_start CHECK (((completed_date IS NULL) OR (completed_date >= schedule_start))),
    CONSTRAINT chk_work_orders_schedule_end_after_start CHECK ((schedule_end >= schedule_start))
);


ALTER TABLE operations.work_orders OWNER TO postgres;

--
-- Name: work_types; Type: TABLE; Schema: operations; Owner: postgres
--

CREATE TABLE operations.work_types (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code integer NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE operations.work_types OWNER TO postgres;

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
-- Name: project_vessel_backfill_1788544000000; Type: TABLE; Schema: projects; Owner: postgres
--

CREATE TABLE projects.project_vessel_backfill_1788544000000 (
    project_id uuid NOT NULL,
    vessel_id uuid NOT NULL
);


ALTER TABLE projects.project_vessel_backfill_1788544000000 OWNER TO postgres;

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
    vessel_id uuid,
    berth_arrival_date date,
    berth_departure_date date,
    port_name text,
    owner_name text,
    CONSTRAINT chk_projects_berth_departure_after_arrival CHECK (((berth_departure_date IS NULL) OR (berth_arrival_date IS NULL) OR (berth_departure_date >= berth_arrival_date))),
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
-- Name: vessels; Type: TABLE; Schema: projects; Owner: postgres
--

CREATE TABLE projects.vessels (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by uuid NOT NULL
);


ALTER TABLE projects.vessels OWNER TO postgres;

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
    price_before_vat numeric,
    vat_rate numeric,
    vat_amount numeric,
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
    vessel_id uuid,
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
-- Name: COLUMN quotations.vessel_id; Type: COMMENT; Schema: sales; Owner: postgres
--

COMMENT ON COLUMN sales.quotations.vessel_id IS 'Which Vessel this quotation belongs to. NULL for every quotation that existed before this column (not backfilled, per explicit instruction). Set alongside project_id, which the service layer validates belongs to this same vessel.';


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
-- Name: alert_log; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.alert_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    event_id uuid NOT NULL,
    item_id uuid NOT NULL,
    warehouse_id uuid NOT NULL,
    recipient_user_id uuid NOT NULL,
    quantity_on_hand numeric(12,3) NOT NULL,
    reorder_point numeric(12,3) NOT NULL,
    delivery_status text DEFAULT 'pending'::text NOT NULL,
    attempt_count integer DEFAULT 0 NOT NULL,
    detected_at timestamp with time zone DEFAULT now() NOT NULL,
    sent_at timestamp with time zone,
    last_error text,
    CONSTRAINT alert_log_attempt_count_nonnegative_ck CHECK ((attempt_count >= 0)),
    CONSTRAINT alert_log_delivery_status_ck CHECK ((delivery_status = ANY (ARRAY['pending'::text, 'sent'::text, 'failed'::text]))),
    CONSTRAINT alert_log_quantity_nonnegative_ck CHECK ((quantity_on_hand >= (0)::numeric)),
    CONSTRAINT alert_log_reorder_nonnegative_ck CHECK ((reorder_point >= (0)::numeric))
);


ALTER TABLE stock_app.alert_log OWNER TO postgres;

--
-- Name: auth_login_attempts; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.auth_login_attempts (
    email_hash text NOT NULL,
    failed_attempts integer DEFAULT 0 NOT NULL,
    locked_until timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT auth_login_attempts_nonnegative_ck CHECK ((failed_attempts >= 0))
);


ALTER TABLE stock_app.auth_login_attempts OWNER TO postgres;

--
-- Name: auth_sessions; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.auth_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    access_token_hash text NOT NULL,
    refresh_token_hash text NOT NULL,
    access_expires_at timestamp with time zone NOT NULL,
    refresh_expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE stock_app.auth_sessions OWNER TO postgres;

--
-- Name: requisition_items; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.requisition_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requisition_id uuid NOT NULL,
    item_id uuid NOT NULL,
    quantity_issued numeric(12,3) NOT NULL,
    quantity_returned numeric(12,3) DEFAULT 0 NOT NULL,
    quantity_consumed numeric(12,3) DEFAULT 0 NOT NULL,
    unit_cost numeric(14,2) DEFAULT 0 NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    movement_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT requisition_items_qty_issued_ck CHECK ((quantity_issued > (0)::numeric)),
    CONSTRAINT requisition_items_qty_returned_ck CHECK (((quantity_returned >= (0)::numeric) AND (quantity_consumed >= (0)::numeric) AND ((quantity_returned + quantity_consumed) <= quantity_issued))),
    CONSTRAINT requisition_items_status_ck CHECK ((status = ANY (ARRAY['pending'::text, 'partially_returned'::text, 'completed'::text])))
);


ALTER TABLE stock_app.requisition_items OWNER TO postgres;

--
-- Name: requisitions; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.requisitions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requisition_no text NOT NULL,
    warehouse_id uuid NOT NULL,
    borrower_name text NOT NULL,
    department text,
    reason text,
    expected_return_date timestamp with time zone,
    evidence_photo_url text,
    status text DEFAULT 'pending'::text NOT NULL,
    performed_by uuid NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT requisitions_status_ck CHECK ((status = ANY (ARRAY['pending'::text, 'partially_returned'::text, 'completed'::text, 'cancelled'::text])))
);


ALTER TABLE stock_app.requisitions OWNER TO postgres;

--
-- Name: return_items; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.return_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    return_id uuid NOT NULL,
    requisition_item_id uuid NOT NULL,
    item_id uuid NOT NULL,
    quantity_returned numeric(12,3) NOT NULL,
    condition text DEFAULT 'good'::text NOT NULL,
    movement_id uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT return_items_condition_ck CHECK ((condition = ANY (ARRAY['good'::text, 'damaged'::text, 'lost'::text]))),
    CONSTRAINT return_items_qty_ck CHECK ((quantity_returned >= (0)::numeric))
);


ALTER TABLE stock_app.return_items OWNER TO postgres;

--
-- Name: returns; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.returns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    return_no text NOT NULL,
    requisition_id uuid NOT NULL,
    returner_name text NOT NULL,
    actual_return_date timestamp with time zone DEFAULT now() NOT NULL,
    days_difference integer DEFAULT 0 NOT NULL,
    evidence_photo_url text,
    received_by uuid NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE stock_app.returns OWNER TO postgres;

--
-- Name: sale_items; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.sale_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    sale_id uuid NOT NULL,
    item_id uuid NOT NULL,
    quantity numeric(12,3) NOT NULL,
    unit_price numeric(14,2) NOT NULL,
    subtotal numeric(14,2) NOT NULL,
    movement_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT sale_items_qty_ck CHECK ((quantity > (0)::numeric)),
    CONSTRAINT sale_items_subtotal_ck CHECK ((subtotal >= (0)::numeric)),
    CONSTRAINT sale_items_unit_price_ck CHECK ((unit_price >= (0)::numeric))
);


ALTER TABLE stock_app.sale_items OWNER TO postgres;

--
-- Name: sales; Type: TABLE; Schema: stock_app; Owner: postgres
--

CREATE TABLE stock_app.sales (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    sale_no text NOT NULL,
    warehouse_id uuid NOT NULL,
    customer_name text NOT NULL,
    customer_phone text,
    customer_tax_id text,
    customer_address text,
    total_amount numeric(14,2) DEFAULT 0 NOT NULL,
    payment_method text DEFAULT 'cash'::text NOT NULL,
    sold_by uuid NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT sales_payment_method_ck CHECK ((payment_method = ANY (ARRAY['cash'::text, 'transfer'::text, 'credit'::text]))),
    CONSTRAINT sales_total_amount_ck CHECK ((total_amount >= (0)::numeric))
);


ALTER TABLE stock_app.sales OWNER TO postgres;

--
-- Name: v_warehouse_managers; Type: VIEW; Schema: stock_app; Owner: postgres
--

CREATE VIEW stock_app.v_warehouse_managers WITH (security_barrier='true') AS
 SELECT warehouse.id AS warehouse_id,
    warehouse.manager_id,
    profile.email,
    account.name
   FROM (((inventory.warehouses warehouse
     JOIN core.users account ON ((account.id = warehouse.manager_id)))
     JOIN core.user_accounts login ON ((login.user_id = account.id)))
     LEFT JOIN core.user_profiles profile ON ((profile.user_id = account.id)))
  WHERE ((warehouse.status = 'active'::inventory.warehouse_status) AND (login.is_active = true));


ALTER VIEW stock_app.v_warehouse_managers OWNER TO postgres;

--
-- Name: schema_migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schema_migrations ALTER COLUMN id SET DEFAULT nextval('public.schema_migrations_id_seq'::regclass);


--
-- Data for Name: accounts; Type: TABLE DATA; Schema: accounting; Owner: postgres
--

COPY accounting.accounts (id, code, name, type, subtype, description, parent_id, is_active, balance, normal_balance, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: budget_categories; Type: TABLE DATA; Schema: accounting; Owner: postgres
--

COPY accounting.budget_categories (id, budget_id, name, type, planned_amount, notes, account_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: budgets; Type: TABLE DATA; Schema: accounting; Owner: postgres
--

COPY accounting.budgets (id, name, description, period, start_date, end_date, status, project_id, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: journal_entries; Type: TABLE DATA; Schema: accounting; Owner: postgres
--

COPY accounting.journal_entries (id, entry_number, date, description, reference, source_type, source_id, total_debit, total_credit, status, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: journal_entry_lines; Type: TABLE DATA; Schema: accounting; Owner: postgres
--

COPY accounting.journal_entry_lines (id, journal_entry_id, account_id, debit, credit, description, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: petty_cash; Type: TABLE DATA; Schema: accounting; Owner: postgres
--

COPY accounting.petty_cash (id, date, description, category, amount, type, payment_method, project_id, receipt_url, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: assets; Type: TABLE DATA; Schema: assets; Owner: postgres
--

COPY assets.assets (id, name, asset_tag, category, description, serial_number, brand, model, purchase_date, purchase_price, current_value, depreciation_rate, location, assigned_to, status, condition, warranty_expiry, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: tool_checkouts; Type: TABLE DATA; Schema: assets; Owner: postgres
--

COPY assets.tool_checkouts (id, tool_id, borrower_id, issued_by_id, checked_out_at, expected_return_at, returned_at, return_notes, project_id, notes, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tool_maintenance; Type: TABLE DATA; Schema: assets; Owner: postgres
--

COPY assets.tool_maintenance (id, tool_id, type, status, description, scheduled_date, completed_date, cost, performed_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tools; Type: TABLE DATA; Schema: assets; Owner: postgres
--

COPY assets.tools (id, name, code, category, description, brand, model, serial_number, location, purchase_date, purchase_price, current_value, condition, status, image_url, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: workflow_rules; Type: TABLE DATA; Schema: automation; Owner: postgres
--

COPY automation.workflow_rules (id, name, is_enabled, trigger_event, entity_type, keyword_filter, action_type, action_payload, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: activity_log; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.activity_log (id, actor_user_id, module_id, action, entity_type, entity_id, entity_title, description, link, created_at) FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.audit_logs (id, actor_user_id, module_id, action, entity_type, entity_id, description, changes, severity, ip_address, created_at) FROM stdin;
\.


--
-- Data for Name: companies; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.companies (id, code, barcode_letter, name, tax_id, address, head_office, tel, email, website, description, logo_url, image_url, is_active, created_at, updated_at) FROM stdin;
053fedf9-3d0d-49aa-b1aa-f7940edf16ca	CA	A	CIRRUS AIR CONDITIONING & REFRIGERATION CO., LTD.	\N	58/23 Moo.6, Thepkasattri Rd., Tambon Ratsada, Mueang Phuket, Phuket 83000	Head Office	+66 76-601-184, +66 76-601-185	info@cirrusmarine.com	www.cirrusmarine.com	\N	\N	\N	t	2026-09-17 08:36:15.259523+07	2026-09-17 08:36:15.259523+07
865942c5-1709-4f1d-b553-421738388106	CS	S	CIRRUS MARINE SERVICES CO., LTD.	0835560018123	58/24 Moo.6, Thepkasattri Rd., Tambon Ratsada, Mueang Phuket, Phuket 83000	Head Office	+66 76-601-184, +66 76-601-185	info@cirrusmarine.com	www.cirrusmarine.com	\N	\N	\N	t	2026-09-17 08:36:15.259523+07	2026-09-17 08:36:15.259523+07
9040fee5-6cc2-49f9-9b90-07f21034e43d	CM	M	CIRRUS MARINE CO., LTD.	0835550008982	58/24 Moo.6, Thepkasattri Rd., Tambon Ratsada, Mueang Phuket, Phuket 83000	Head Office	+66 76-601-184, +66 76-601-185	info@cirrusmarine.com	www.cirrusmarine.com	\N	\N	\N	t	2026-09-17 08:36:15.259523+07	2026-09-17 13:07:01.141974+07
\.


--
-- Data for Name: company_bank_accounts; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.company_bank_accounts (id, company_id, bank_name, branch, bank_address, account_name, account_no, swift, account_type, is_default, is_active, created_at, updated_at) FROM stdin;
1ecbbba6-b594-4fd6-a90b-26cc42a3eec0	053fedf9-3d0d-49aa-b1aa-f7940edf16ca	Bangkok Bank Public Company Limited	Phuket Branch	22 Phangnga Rd., Tambon Talat Yai, Mueang Phuket District, Phuket 83000	CIRRUS AIR CONDITIONING & REFRIGERATION CO., LTD.	264-4-50133-6	BKKBTHBK	Savings Account	t	t	2026-11-28 09:15:06.833905+07	2026-11-28 09:15:06.833905+07
d98bb512-5651-498e-a98a-90be82b31365	865942c5-1709-4f1d-b553-421738388106	Siam Commercial Bank Plc.	Phuket Boat Lagoon Sub Branch	14/1 Moo.2, Thepkasattri Rd., Tambon Koh Kaew, Mueang Phuket, Phuket 83000	CIRRUS MARINE SERVICES CO., LTD.	886-217160-5	SICOTHBK	Savings Account	t	t	2026-11-28 09:15:06.833905+07	2026-11-28 09:15:06.833905+07
d597a600-64c9-4791-9c48-1ee630767dc6	9040fee5-6cc2-49f9-9b90-07f21034e43d	Bangkok Bank Public Company Limited	Phuket Branch	22 Phangnga Rd., Tambon Talat Yai, Mueang Phuket District, Phuket 83000	CIRRUS MARINE CO., LTD.	264-4-50132-8	BKKBTHBK	Savings Account	t	t	2026-11-28 09:15:06.833905+07	2026-11-28 09:15:06.833905+07
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.departments (id, code, name, description, is_active, created_at, updated_at, company_id) FROM stdin;
2a4d51d9-17fa-4d45-a00e-f204989e0066	ADMIN	Administration	Administration Department	t	2026-10-31 10:36:58.297651+07	2026-10-31 10:36:58.297651+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
ed46a4ae-2ba9-40f3-b61b-6976662b3600	HR	Human Resources & Administration	HR and Administration Department	t	2026-10-31 15:00:27.24513+07	2026-10-31 15:12:32.003449+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
98b83f3f-8b0d-4b72-b1d0-5a2ba488dd04	STOCK_STORE	Stock/Store	Stock and Store Department	t	2026-11-11 08:04:26.753861+07	2026-11-11 08:04:26.753861+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
d07f13f1-0965-43df-a9c0-1b2541988b63	SERVICE_ADMIN	Service Admin	Service Administration Department	t	2026-11-11 08:04:26.753861+07	2026-11-11 08:04:26.753861+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
cccc6554-7081-4a45-aa35-311509581327	SALES_MARKETING	Sales Marketing	Sales and Marketing Department	t	2026-11-11 08:04:26.753861+07	2026-11-11 08:04:26.753861+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
bb6d97f3-26a8-47f2-87b5-266049db4782	TECHNICIAN	Technician	Field / Technician Department	t	2026-11-11 08:04:26.753861+07	2026-11-11 08:04:26.753861+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
a974c3e2-7997-402a-9bf4-eb4c9fa37d8d	ACCOUNTING	Accounting	Accounting Department	t	2026-11-11 08:04:26.753861+07	2026-11-11 08:04:26.753861+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
7323a38b-a19e-497e-bb6a-d23c89e44069	IT	IT	Information Technology Department	t	2026-11-11 08:04:26.753861+07	2026-11-11 08:04:26.753861+07	9040fee5-6cc2-49f9-9b90-07f21034e43d
\.


--
-- Data for Name: employees; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.employees (id, user_id, employee_code, start_date, employment_type, employment_status, end_date, created_at, updated_at, salary) FROM stdin;
0e34daaa-240b-410c-be64-08f40a1bef1b	1becbc4e-3577-4c25-994d-65be2f6ad328	26061601	2026-06-16	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	\N
8a8bf5d5-1c4c-4e89-b32c-1c4bb5f14bdd	a2dcc816-647a-4192-9f85-1573c559e408	2610161	2026-10-19	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	\N
201afdde-9a7e-492d-addf-b1054ec2e946	95bed314-8681-40aa-ac53-d37134d2567f	26060601	2026-06-06	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	\N
5b7b9818-3011-47a4-a9f4-9e0fc0776bf8	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2610101	2026-07-29	intern	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	\N
adf115dc-c7c1-474f-8503-c068eb88a3de	f4ee182d-abea-4571-8612-aa31991cf6f8	26081701	2026-04-16	intern	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	\N
47f49f31-516b-42a9-af30-ae0184bc1d75	81c34f06-18d1-45cc-9216-2a5f94e50fab	260831	2026-10-06	full_time	active	\N	2026-10-31 11:44:25.813162+07	2026-11-26 15:11:10.243226+07	16000.000
c2d627e9-27f3-4f23-ae91-2823f7baafda	b3198b83-ce41-464d-8388-196a1d37b9d5	2511033	2025-11-03	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	25000.000
3f90c5e2-c47c-46fd-91bf-e69d22e630fc	5f3ee152-31c9-4938-8bd5-e6f201b7f0cf	2609021	2026-09-02	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	18000.000
bf80f4b1-4294-4cc0-a2f7-901fe4b3e937	6326f502-6452-476e-9e20-2734df8360a0	2609121	2026-09-12	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	25000.000
c20d27c1-e165-431c-86b9-68cae0a99671	80882333-58a6-492c-8b04-e26d4e8ad3be	2609261	2026-10-05	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	20000.000
c68bf370-6292-4281-a06f-7c4415865c86	54e82bd9-8570-4713-b83e-aa98c540dc6b	26060501	2026-06-05	full_time	active	\N	2026-11-07 10:29:23.439908+07	2026-11-26 15:11:10.243226+07	19000.000
\.


--
-- Data for Name: modules; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.modules (id, code, name, description, sort_order, created_at, updated_at, created_by) FROM stdin;
92c39ada-88cf-437b-983b-0dd5487a9a0f	overview	Overview	Dashboard, activity feed, notifications, calendar, reminders	1	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
23fe738c-8eca-4618-b2ce-32e5103ba30e	projects	Projects	Projects and tasks	2	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
99100932-d7a2-419c-9504-da20d1b4fb23	work_orders	Work Orders	Maintenance/repair/installation work orders and scheduling	3	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
691bd899-45e6-411f-a1ac-04fd6aa53de1	technician_reports	Technician Reports	Field work reports	4	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
adc2d14e-96a1-43d4-b638-167a8cb61574	time_tracking	Time Tracking	Logged time entries	5	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
6c1a2ee8-2fc9-40c1-b8eb-4cfc29af9efd	attendance	Attendance	Daily attendance and clock in/out	6	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
e9bb960b-509c-4234-ad40-13fa62ae1fca	leave	Leave	Leave requests and balances	7	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
c7b7d47e-e499-41ba-9378-42cf2849bfcd	payroll	Payroll	Payroll runs	8	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
7293b0e6-11d0-4bce-88ab-951803afdb8f	expense_claims	Expense Claims	Employee reimbursement requests	9	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
d1a1986b-393a-4021-bfd8-ef67fbdb73ff	finance	Finance	Chart of accounts, journal entries, budgets, petty cash	10	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
ace7ec30-f6bf-440b-8def-2afecfbdff87	documents	Documents	Shared documents and templates	11	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
26d484e3-bb2b-42b7-a923-7d3500a79062	assets	Assets	Fixed assets and tools & equipment	12	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
851f5bea-caf1-41c3-ac62-8eabfd0ea001	fleet	Fleet	Vehicles and vehicle logs	13	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
e6a87ecf-776e-4c36-8bac-5d4c11be7359	maintenance	Maintenance	Preventive/corrective maintenance schedules	14	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
eac7a833-d036-4c6c-8319-c11cff2fe1b5	safety	Safety	Safety incidents and quality control inspections	15	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
08d9a550-de9c-4b80-b915-afcc442c24fa	training	Training	Training records and certifications	16	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
cffc94b6-bdf0-4356-8aa9-f29c4be7e407	kpi	KPI	KPI goal tracking	17	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
3ee43967-6c37-4e34-a663-a8a3d7c9bd06	settings	Settings	Organization profile and business settings	18	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
88db954c-3ce7-4862-800c-3ec1afcf756e	user_access	User Access	Users, roles, and invitations	19	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
8a8a9520-9fcd-4d92-9efc-eda168f61bc9	automation	Automation	Workflow automation rules	20	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
d88210e4-efb5-4c9a-97a6-adad14e80afa	inventory	Inventory	Platform-wide item catalog and stock ledger	21	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
d62ca453-4310-4a8b-92dc-ef3ab8db39b8	crm	CRM	Clients, contacts, and interactions	22	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
7dd34960-aced-4a90-b385-85624452978d	sales	Sales	Quotations, invoices, payments, and recurring billing	23	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
cda6b255-99b9-4b71-b967-9c7f55a52d45	procurement	Procurement	Suppliers, purchase orders, RFQs, and supplier quotes	24	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
3b489506-ca26-4fa5-bb03-0c755982671a	portal	Client Portal	Client-facing bearer-token access and feedback	25	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N
c4e938c9-6509-4dd2-824e-60ee5acefd2b	work_assignments	Work Assignments	Employee-to-Work-Order/Project/Scheduled-Job/Task assignment records (hr.work_assignments) — the authoritative source for who is responsible for/can see a Work Order's shared operational data	26	2026-09-10 16:01:04.155756+07	2026-09-10 16:01:04.155756+07	\N
fd50a1ac-c4d0-4916-91ef-f444c1f51869	team_members	Team Members	Employee records (hr.team_members) -- the employee identity, distinct from core.users (the login identity)	27	2026-09-19 07:51:59.767393+07	2026-09-19 07:51:59.767393+07	\N
89b76c24-d318-40d6-b1c3-efcc4155ebfb	borrowing	Borrowing	Tool/equipment borrowing checkout and return (inventory_sys)	28	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N
66a6c9b9-637a-4b90-8427-c514bfa54cb4	stock_operations	Stock Operations	Direct, no-workflow stock receipt/issue/return actions (inventory_sys)	29	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N
5ceae49c-1254-48e1-9967-371c47dc39f1	stock_adjustments	Stock Adjustments	Manual stock quantity corrections (inventory_sys)	30	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N
8e4a80e1-7d7c-4294-83af-aca71da8c1e4	stock_transfers	Stock Transfers	Stock transfers between warehouses (inventory_sys)	31	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N
c9e891e9-4f4a-4ae3-a3d5-a227abf53e54	stock_reservations	Stock Reservations	Stock holds backing ems-backend's job-parts material request/issue/use/return flow (inventory_sys)	32	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N
6f209c38-a343-4577-9c45-01a256d6e0ad	requisitions	Requisitions	Internal material requisition requests (inventory_sys)	33	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N
2969fa36-0edb-4d16-8778-de045f8583c4	purchase_receipts	Purchase Receipts	Supplier delivery receiving and completion (inventory_sys)	34	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N
7ab3cb9f-a659-411d-afac-e107ff70a751	sales_reports	Sales Reports	\N	35	2026-10-14 11:14:41.526695+07	2026-10-14 11:14:41.526695+07	\N
240cf88b-1008-4fe4-9123-4ff1a9ac8edc	device_scans	Device Scans	Fingerprint device (HIP CMi681S) scan feed review -- attendance windows, device/team-member mapping, raw scan log	36	2026-10-23 13:17:51.920476+07	2026-10-23 13:17:51.920476+07	\N
\.


--
-- Data for Name: notification_preferences; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.notification_preferences (id, user_id, module_id, channel, is_enabled, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.notifications (id, user_id, module_id, title, message, type, is_read, link, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: organization; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.organization (id, legal_name, display_name, tagline, industry, tax_id, currency, timezone, date_format, fiscal_year_start, logo_url, address, city, state, postal_code, country, phone, email, website, payment_terms, singleton, created_at, updated_at, created_by) FROM stdin;
05ec1fa1-f4e9-4bb3-bb7f-4871bb5e3f81	Cirrus Marine .co .ltd	Cirrus Marine	\N	\N	\N	USD	UTC	YYYY-MM-DD	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	2026-09-04 14:29:52.163517+07	2026-09-29 08:28:41.601682+07	\N
\.


--
-- Data for Name: permissions; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.permissions (id, module_id, action, code, description, created_at, updated_at, created_by, domain) FROM stdin;
2f6f0b71-56b7-4793-b823-73d4663ed38b	7ab3cb9f-a659-411d-afac-e107ff70a751	read	sales.reports.read	Read — Sales Reports	2026-10-14 11:14:41.526695+07	2026-10-14 11:14:41.526695+07	\N	office
bd5cb32c-3c5f-46bf-8236-a7c66fdeb84c	240cf88b-1008-4fe4-9123-4ff1a9ac8edc	read	device_scans.read	Read — Device Scans	2026-10-23 13:17:51.920476+07	2026-10-23 13:17:51.920476+07	\N	office
b9ede89d-43fd-4abe-b265-529fba045ecf	240cf88b-1008-4fe4-9123-4ff1a9ac8edc	update	device_scans.update	Update — Device Scans	2026-10-23 13:17:51.920476+07	2026-10-23 13:17:51.920476+07	\N	office
4691bab6-661e-403a-961d-9e2faa6cf5ae	fd50a1ac-c4d0-4916-91ef-f444c1f51869	delete	team_members.delete	Delete — Team Members	2026-10-28 10:22:20.657082+07	2026-10-28 10:22:20.657082+07	\N	shared
b1426504-d0b3-43b5-aeac-f8be51b9eac8	7dd34960-aced-4a90-b385-85624452978d	revise	sales.revise	Revise quotation	2026-11-13 14:56:58.599971+07	2026-11-13 14:56:58.599971+07	\N	office
b93b4c04-6c00-4db1-a9af-1f2bf09d55a2	eac7a833-d036-4c6c-8319-c11cff2fe1b5	create	safety.create	Create — Safety	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	field
3742ce1a-7212-485e-81a1-8cf46e845726	d88210e4-efb5-4c9a-97a6-adad14e80afa	export	inventory.export	Export — Inventory	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	field
05a7af3d-1c18-4762-ba12-b5e845a1bd4c	d88210e4-efb5-4c9a-97a6-adad14e80afa	delete	inventory.delete	Delete — Inventory	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	field
53a7dbc5-c620-4ecb-93c7-2ee461410db9	d88210e4-efb5-4c9a-97a6-adad14e80afa	read	inventory.read	Read — Inventory	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	field
59dce4b4-0f92-4786-a37e-5da6e6b18938	d88210e4-efb5-4c9a-97a6-adad14e80afa	update	inventory.update	Update — Inventory	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	field
e8d4223e-cd3a-46c6-8230-5fc68d2c132a	d88210e4-efb5-4c9a-97a6-adad14e80afa	create	inventory.create	Create — Inventory	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	field
ceaf7042-9a64-455b-8315-e872467071bb	92c39ada-88cf-437b-983b-0dd5487a9a0f	export	overview.export	Export — Overview	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6	92c39ada-88cf-437b-983b-0dd5487a9a0f	read	overview.read	Read — Overview	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
88a8cdc2-f987-4a47-b7fc-4c094692cfee	23fe738c-8eca-4618-b2ce-32e5103ba30e	read	projects.read	Read — Projects	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
4a0e6362-622e-4b78-b90c-bddfd0045a6d	99100932-d7a2-419c-9504-da20d1b4fb23	update	work_orders.update	Update — Work Orders	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
df12706a-42b5-4a18-b7f4-b7a9c7bd93cd	99100932-d7a2-419c-9504-da20d1b4fb23	read	work_orders.read	Read — Work Orders	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
e6358ed1-0cf2-473d-93d7-a0a2a71446ad	691bd899-45e6-411f-a1ac-04fd6aa53de1	read	technician_reports.read	Read — Technician Reports	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
baa7054c-614d-454b-8c4c-3039de8dc789	691bd899-45e6-411f-a1ac-04fd6aa53de1	create	technician_reports.create	Create — Technician Reports	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
12594e86-cbf0-4827-9c74-90c58f05e3d2	adc2d14e-96a1-43d4-b638-167a8cb61574	read	time_tracking.read	Read — Time Tracking	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
f307bf4d-3e21-4324-96db-03671d3146f4	adc2d14e-96a1-43d4-b638-167a8cb61574	create	time_tracking.create	Create — Time Tracking	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
440111f1-9d98-4315-a6ce-8dc7ad9e8d0f	6c1a2ee8-2fc9-40c1-b8eb-4cfc29af9efd	read	attendance.read	Read — Attendance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
688df471-43d5-44ef-8fa5-e64e1771a422	6c1a2ee8-2fc9-40c1-b8eb-4cfc29af9efd	create	attendance.create	Create — Attendance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
778632f1-8e19-4ed0-b853-f14b4748767e	e9bb960b-509c-4234-ad40-13fa62ae1fca	read	leave.read	Read — Leave	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
45718a27-ecf5-49d4-bf60-ac7dfea0c41d	e9bb960b-509c-4234-ad40-13fa62ae1fca	create	leave.create	Create — Leave	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
2aed4ae1-c6d0-4219-99f1-cfd7bea3ebce	7293b0e6-11d0-4bce-88ab-951803afdb8f	read	expense_claims.read	Read — Expense Claims	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
41ef61be-1262-4659-b2af-2fdf0cd95a3f	7293b0e6-11d0-4bce-88ab-951803afdb8f	create	expense_claims.create	Create — Expense Claims	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
5d925764-2b0d-4b2f-8be6-44bae4783616	26d484e3-bb2b-42b7-a923-7d3500a79062	read	assets.read	Read — Assets	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
469ab036-8a36-43ce-ac0a-c7f97c497711	851f5bea-caf1-41c3-ac62-8eabfd0ea001	read	fleet.read	Read — Fleet	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
34b853f5-2754-4439-9548-66b28eb8d9c0	e6a87ecf-776e-4c36-8bac-5d4c11be7359	read	maintenance.read	Read — Maintenance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
fd977c34-3179-4c0e-b992-dd8def119d11	eac7a833-d036-4c6c-8319-c11cff2fe1b5	read	safety.read	Read — Safety	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4	08d9a550-de9c-4b80-b915-afcc442c24fa	read	training.read	Read — Training	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
4104d86b-6f99-46d1-a772-18704fe81bbc	08d9a550-de9c-4b80-b915-afcc442c24fa	create	training.create	Create — Training	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
437e9157-c0cd-47bd-b8c1-196ba4d6826e	cffc94b6-bdf0-4356-8aa9-f29c4be7e407	read	kpi.read	Read — KPI	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	shared
2d6baf07-5a39-4ee0-b5f7-4471f33aea37	fd50a1ac-c4d0-4916-91ef-f444c1f51869	read	team_members.read	Read — Team Members	2026-09-19 07:51:59.767393+07	2026-09-28 10:08:10.668624+07	\N	shared
0a8b178f-eebf-40d2-88a3-2bdc363070e7	23fe738c-8eca-4618-b2ce-32e5103ba30e	export	projects.export	Export — Projects	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
b4204ac1-4dde-4cac-8045-442a310592e8	23fe738c-8eca-4618-b2ce-32e5103ba30e	delete	projects.delete	Delete — Projects	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
8c358bff-3c3c-4063-bd87-d627fe78faec	23fe738c-8eca-4618-b2ce-32e5103ba30e	update	projects.update	Update — Projects	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
6b59f038-e262-4581-a589-ec7c868b1b91	23fe738c-8eca-4618-b2ce-32e5103ba30e	create	projects.create	Create — Projects	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
06bd5a79-af32-4612-ae8f-72ee524c485b	99100932-d7a2-419c-9504-da20d1b4fb23	export	work_orders.export	Export — Work Orders	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
4a964220-28ac-4d1e-a180-5ddd9f9341bb	99100932-d7a2-419c-9504-da20d1b4fb23	delete	work_orders.delete	Delete — Work Orders	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
d05b98c5-a427-49e8-be8b-25b038d66f1d	99100932-d7a2-419c-9504-da20d1b4fb23	create	work_orders.create	Create — Work Orders	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
7c9317e5-528d-43d9-911d-03dabbf067dc	691bd899-45e6-411f-a1ac-04fd6aa53de1	export	technician_reports.export	Export — Technician Reports	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
bed20ba1-7b36-47f6-8410-d3b78f855dfb	691bd899-45e6-411f-a1ac-04fd6aa53de1	approve	technician_reports.approve	Approve — Technician Reports	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
377ead51-95a2-4215-9998-23f4355bd598	691bd899-45e6-411f-a1ac-04fd6aa53de1	delete	technician_reports.delete	Delete — Technician Reports	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
9e2a1c4e-f54b-45e4-9870-3ef3260b319f	691bd899-45e6-411f-a1ac-04fd6aa53de1	update	technician_reports.update	Update — Technician Reports	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
a517efb9-b75d-464c-99c7-dc1838450f03	adc2d14e-96a1-43d4-b638-167a8cb61574	export	time_tracking.export	Export — Time Tracking	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
3ac031f7-2eba-4f87-bac2-52807ab6d3dd	adc2d14e-96a1-43d4-b638-167a8cb61574	delete	time_tracking.delete	Delete — Time Tracking	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
b518ae3e-96f3-4a95-bb9e-e3a6bae798c9	adc2d14e-96a1-43d4-b638-167a8cb61574	update	time_tracking.update	Update — Time Tracking	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
af64e13f-4a78-4fd2-a6b6-40f3b0186791	6c1a2ee8-2fc9-40c1-b8eb-4cfc29af9efd	export	attendance.export	Export — Attendance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
5d6f9e89-7dba-4870-9e00-17ee7051ee38	6c1a2ee8-2fc9-40c1-b8eb-4cfc29af9efd	update	attendance.update	Update — Attendance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
d0f0c7c9-e238-4d1d-96e5-0609a4adef85	e9bb960b-509c-4234-ad40-13fa62ae1fca	export	leave.export	Export — Leave	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
6e04e3a2-ded4-4384-bbba-1851260c785d	e9bb960b-509c-4234-ad40-13fa62ae1fca	approve	leave.approve	Approve — Leave	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
38af85e1-43e5-4896-92c6-f15cecce50c0	e9bb960b-509c-4234-ad40-13fa62ae1fca	update	leave.update	Update — Leave	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
2d976f18-8448-4caf-93a0-4b3bc4114f25	c7b7d47e-e499-41ba-9378-42cf2849bfcd	export	payroll.export	Export — Payroll	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
13378eba-bc9d-4117-8f20-6aefce2053e3	c7b7d47e-e499-41ba-9378-42cf2849bfcd	approve	payroll.approve	Approve — Payroll	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
e7dd8d59-c70e-4347-acc4-dfc4a2f411e0	c7b7d47e-e499-41ba-9378-42cf2849bfcd	delete	payroll.delete	Delete — Payroll	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
023d1b96-c3d1-41e4-bcf2-7c00d5d30dec	c7b7d47e-e499-41ba-9378-42cf2849bfcd	update	payroll.update	Update — Payroll	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
8c46ab78-6d26-4560-adf7-cfd95c3e56e6	c7b7d47e-e499-41ba-9378-42cf2849bfcd	read	payroll.read	Read — Payroll	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
69524835-8278-421e-accc-26e0e960cd79	c7b7d47e-e499-41ba-9378-42cf2849bfcd	create	payroll.create	Create — Payroll	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
baeb5037-e9bd-420a-b2a9-1c7e9d43caa6	7293b0e6-11d0-4bce-88ab-951803afdb8f	export	expense_claims.export	Export — Expense Claims	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
679a16d9-08ee-41c2-97a6-c666f15538ea	7293b0e6-11d0-4bce-88ab-951803afdb8f	approve	expense_claims.approve	Approve — Expense Claims	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
c9c15eca-92ac-44b8-b8de-d6adcade3a3d	7293b0e6-11d0-4bce-88ab-951803afdb8f	delete	expense_claims.delete	Delete — Expense Claims	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
752b1d9b-127a-46a6-9d1b-61fff5ea5eb8	7293b0e6-11d0-4bce-88ab-951803afdb8f	update	expense_claims.update	Update — Expense Claims	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
1af03b49-76e3-4fa6-9672-b90546996f6e	d1a1986b-393a-4021-bfd8-ef67fbdb73ff	export	finance.export	Export — Finance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
c4d33c34-e018-4253-b32d-38eb47c741fc	d1a1986b-393a-4021-bfd8-ef67fbdb73ff	approve	finance.approve	Approve — Finance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
0006aa12-0c5d-4236-bf4d-a111b6571f1d	d1a1986b-393a-4021-bfd8-ef67fbdb73ff	delete	finance.delete	Delete — Finance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
e8dc1cde-58c4-4f02-8dad-fca5b62aa162	d1a1986b-393a-4021-bfd8-ef67fbdb73ff	update	finance.update	Update — Finance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
a1a8ce6d-25b0-4073-9fc5-46a7c930d2fb	d1a1986b-393a-4021-bfd8-ef67fbdb73ff	read	finance.read	Read — Finance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
4cefb09a-623b-4fcd-b7ec-8367e934c52b	d1a1986b-393a-4021-bfd8-ef67fbdb73ff	create	finance.create	Create — Finance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
99e8db00-1f05-4675-a310-a2757c13babf	ace7ec30-f6bf-440b-8def-2afecfbdff87	export	documents.export	Export — Documents	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
dca667b5-61dd-4798-b54f-6fee5954389b	ace7ec30-f6bf-440b-8def-2afecfbdff87	delete	documents.delete	Delete — Documents	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
5f606118-814e-4f12-a6d4-a1bff6947a9a	ace7ec30-f6bf-440b-8def-2afecfbdff87	update	documents.update	Update — Documents	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
99db7bf7-7765-4ee4-8010-4366100e4713	ace7ec30-f6bf-440b-8def-2afecfbdff87	read	documents.read	Read — Documents	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
19de45f6-b61c-4d5c-99c2-171ed41b42ec	ace7ec30-f6bf-440b-8def-2afecfbdff87	create	documents.create	Create — Documents	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
a66beba7-8852-4375-b924-0a9691239c41	26d484e3-bb2b-42b7-a923-7d3500a79062	export	assets.export	Export — Assets	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
445fd87d-f867-4ae3-bcbb-57b8ad75705c	26d484e3-bb2b-42b7-a923-7d3500a79062	delete	assets.delete	Delete — Assets	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
7eed8d65-ca0a-4706-82ff-c4928798d92b	26d484e3-bb2b-42b7-a923-7d3500a79062	update	assets.update	Update — Assets	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
09f0619c-c00c-44d4-9be0-5b57d9d51493	26d484e3-bb2b-42b7-a923-7d3500a79062	create	assets.create	Create — Assets	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
672df833-5aaa-48e8-822b-80a4075326f8	851f5bea-caf1-41c3-ac62-8eabfd0ea001	export	fleet.export	Export — Fleet	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
2677ccfb-8342-47a9-bbab-e9b1702f4da1	851f5bea-caf1-41c3-ac62-8eabfd0ea001	delete	fleet.delete	Delete — Fleet	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
4e9e5fa0-c8d9-4d1b-a78b-c1d14954f219	851f5bea-caf1-41c3-ac62-8eabfd0ea001	update	fleet.update	Update — Fleet	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
dac53e04-dbfa-4c67-b489-c48a7740574a	851f5bea-caf1-41c3-ac62-8eabfd0ea001	create	fleet.create	Create — Fleet	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
1c0303f6-442e-43cb-92f7-803b649393a6	e6a87ecf-776e-4c36-8bac-5d4c11be7359	export	maintenance.export	Export — Maintenance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
65505ccd-691c-47e6-bcd8-044523eac6c9	e6a87ecf-776e-4c36-8bac-5d4c11be7359	delete	maintenance.delete	Delete — Maintenance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
e91ba03c-09b3-4b39-a3f9-b9130ab8fe92	e6a87ecf-776e-4c36-8bac-5d4c11be7359	update	maintenance.update	Update — Maintenance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
f75c638a-113e-4eb1-8193-047886a08991	e6a87ecf-776e-4c36-8bac-5d4c11be7359	create	maintenance.create	Create — Maintenance	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
e0e0529d-e340-43b4-b019-04047b72a223	eac7a833-d036-4c6c-8319-c11cff2fe1b5	export	safety.export	Export — Safety	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
7ec1d604-c785-4ae6-8d7d-103e0b632cc1	eac7a833-d036-4c6c-8319-c11cff2fe1b5	approve	safety.approve	Approve — Safety	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
1fd99930-93e1-4c94-a4af-0c0e48b07084	eac7a833-d036-4c6c-8319-c11cff2fe1b5	update	safety.update	Update — Safety	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
e309138f-a2dd-402c-a22f-c9dced713662	08d9a550-de9c-4b80-b915-afcc442c24fa	export	training.export	Export — Training	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
fe485c12-6103-4dbf-a9ea-f3b678e59338	08d9a550-de9c-4b80-b915-afcc442c24fa	delete	training.delete	Delete — Training	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
0f33f26a-0b8d-4017-8f75-75f5fb1d516c	08d9a550-de9c-4b80-b915-afcc442c24fa	update	training.update	Update — Training	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
fd7d7327-59d5-45d2-86dd-adf4795d1806	cffc94b6-bdf0-4356-8aa9-f29c4be7e407	export	kpi.export	Export — KPI	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
8cca3fa9-21ff-4db6-a197-626511bf5d66	cffc94b6-bdf0-4356-8aa9-f29c4be7e407	delete	kpi.delete	Delete — KPI	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
9fce335f-fd0c-44da-8597-fdfb8f88a84a	cffc94b6-bdf0-4356-8aa9-f29c4be7e407	update	kpi.update	Update — KPI	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
09931e03-3d69-4093-bd45-b11145345dc9	cffc94b6-bdf0-4356-8aa9-f29c4be7e407	create	kpi.create	Create — KPI	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
38c60a8d-018b-4523-8119-d05e73036d74	3ee43967-6c37-4e34-a663-a8a3d7c9bd06	update	settings.update	Update — Settings	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
0a4b6173-fbf2-447d-98f4-3532c089bf7b	3ee43967-6c37-4e34-a663-a8a3d7c9bd06	read	settings.read	Read — Settings	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
d12d90bf-d709-4e3d-b986-3efbc29f6615	88db954c-3ce7-4862-800c-3ec1afcf756e	export	user_access.export	Export — User Access	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
e01f98bb-91e7-4096-b058-a0aef12cb3d9	88db954c-3ce7-4862-800c-3ec1afcf756e	approve	user_access.approve	Approve — User Access	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
4f380978-ec8d-4f58-b4b0-fe0c6019fad3	88db954c-3ce7-4862-800c-3ec1afcf756e	delete	user_access.delete	Delete — User Access	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
cb32497d-7e2c-4e2c-b846-cb635fd3425c	88db954c-3ce7-4862-800c-3ec1afcf756e	update	user_access.update	Update — User Access	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
86c49863-3192-4f8b-8b9e-af2e7d2c3c01	88db954c-3ce7-4862-800c-3ec1afcf756e	read	user_access.read	Read — User Access	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
a6b9c320-9c9a-49a9-b903-768754e80d02	88db954c-3ce7-4862-800c-3ec1afcf756e	create	user_access.create	Create — User Access	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
9f5dac93-d82b-4436-92c6-2538ffc39af9	8a8a9520-9fcd-4d92-9efc-eda168f61bc9	delete	automation.delete	Delete — Automation	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
169fe3e1-718e-4ed2-9fbf-abe3ea0519d6	8a8a9520-9fcd-4d92-9efc-eda168f61bc9	update	automation.update	Update — Automation	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
a02d9dc8-3cae-4b71-b915-60b7f31e5244	8a8a9520-9fcd-4d92-9efc-eda168f61bc9	read	automation.read	Read — Automation	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
a10e6d2f-e2e5-4667-a602-9e06167d7e32	8a8a9520-9fcd-4d92-9efc-eda168f61bc9	create	automation.create	Create — Automation	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
1a5ab2a6-6f39-4a31-b552-d41f06e6a963	d62ca453-4310-4a8b-92dc-ef3ab8db39b8	export	crm.export	Export — CRM	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
44aaca4f-9ce4-4374-94ca-a516a0eda7fb	d62ca453-4310-4a8b-92dc-ef3ab8db39b8	delete	crm.delete	Delete — CRM	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
36a34680-bb94-4ab4-9641-6de6754dfad1	d62ca453-4310-4a8b-92dc-ef3ab8db39b8	update	crm.update	Update — CRM	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
d259fe09-f337-4620-89a0-78c28e0fe680	d62ca453-4310-4a8b-92dc-ef3ab8db39b8	read	crm.read	Read — CRM	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
5487a5c5-b102-450f-87d4-0bbfc5550691	d62ca453-4310-4a8b-92dc-ef3ab8db39b8	create	crm.create	Create — CRM	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
2ace8c0c-a6ef-47b7-8d5d-e90777807d5c	7dd34960-aced-4a90-b385-85624452978d	export	sales.export	Export — Sales	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
27bd0758-96f9-49ab-89de-11f6b072cdbb	7dd34960-aced-4a90-b385-85624452978d	approve	sales.approve	Approve — Sales	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
720b1026-2f86-4115-be94-349cdb73e219	7dd34960-aced-4a90-b385-85624452978d	delete	sales.delete	Delete — Sales	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
2d4fce07-9588-478f-bf9f-9b1ef7df24e7	7dd34960-aced-4a90-b385-85624452978d	update	sales.update	Update — Sales	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
de4ef431-4d73-48c6-8123-260627e43ad2	7dd34960-aced-4a90-b385-85624452978d	read	sales.read	Read — Sales	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
d67873b7-8a5d-4e2f-b942-1a7b50e4edda	7dd34960-aced-4a90-b385-85624452978d	create	sales.create	Create — Sales	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
2e1a411b-b8f5-4935-8d4c-aebe98a91cfc	cda6b255-99b9-4b71-b967-9c7f55a52d45	export	procurement.export	Export — Procurement	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
1b2d135b-7ede-4cfd-8a05-c9e9f75aa595	cda6b255-99b9-4b71-b967-9c7f55a52d45	approve	procurement.approve	Approve — Procurement	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
d2f9857e-bc79-4b27-be78-37f0231c4fdd	cda6b255-99b9-4b71-b967-9c7f55a52d45	delete	procurement.delete	Delete — Procurement	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
945a5219-0848-47e8-9ada-9f786acbbb77	cda6b255-99b9-4b71-b967-9c7f55a52d45	update	procurement.update	Update — Procurement	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
b8bad001-b0cf-4a04-b05d-3c1ce079d1bb	cda6b255-99b9-4b71-b967-9c7f55a52d45	read	procurement.read	Read — Procurement	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
ca37f3cd-ce59-4c00-b585-490f0e107c37	cda6b255-99b9-4b71-b967-9c7f55a52d45	create	procurement.create	Create — Procurement	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
57cf9c46-3e8c-4084-a01a-16dc5346906c	3b489506-ca26-4fa5-bb03-0c755982671a	export	portal.export	Export — Client Portal	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
b1d6dfe8-25f8-4a4c-a952-63e195a0e8da	3b489506-ca26-4fa5-bb03-0c755982671a	update	portal.update	Update — Client Portal	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
08330d0a-bd9d-4fdf-a357-4af01190d255	3b489506-ca26-4fa5-bb03-0c755982671a	read	portal.read	Read — Client Portal	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
483a9834-45e2-49eb-86bb-3438622657e8	3b489506-ca26-4fa5-bb03-0c755982671a	create	portal.create	Create — Client Portal	2026-09-04 14:29:52.163517+07	2026-09-28 10:08:10.668624+07	\N	office
590de811-400e-42fa-9228-715a10eb5107	c4e938c9-6509-4dd2-824e-60ee5acefd2b	read	work_assignments.read	Read — Work Assignments	2026-09-10 16:01:04.155756+07	2026-09-28 10:08:10.668624+07	\N	office
32ee5b54-4ffb-4615-b71b-8ca245ac95e4	c4e938c9-6509-4dd2-824e-60ee5acefd2b	create	work_assignments.create	Create — Work Assignments	2026-09-10 16:01:04.155756+07	2026-09-28 10:08:10.668624+07	\N	office
e3258e8b-43d4-40bf-9042-e294d6b0e39a	c4e938c9-6509-4dd2-824e-60ee5acefd2b	update	work_assignments.update	Update — Work Assignments	2026-09-10 16:01:04.155756+07	2026-09-28 10:08:10.668624+07	\N	office
cf21e178-c58f-4d26-9734-e68baa9e1b63	c4e938c9-6509-4dd2-824e-60ee5acefd2b	delete	work_assignments.delete	Delete — Work Assignments	2026-09-10 16:01:04.155756+07	2026-09-28 10:08:10.668624+07	\N	office
a948443c-0c7f-469a-9769-81f2fd551e94	fd50a1ac-c4d0-4916-91ef-f444c1f51869	create	team_members.create	Create — Team Members	2026-09-19 07:51:59.767393+07	2026-09-28 10:08:10.668624+07	\N	office
b963b0cd-a539-4720-b3b4-c12d35b358d8	fd50a1ac-c4d0-4916-91ef-f444c1f51869	update	team_members.update	Update — Team Members	2026-09-19 07:51:59.767393+07	2026-09-28 10:08:10.668624+07	\N	office
6229a750-bc7c-47ce-b29b-4c1c6888b2a7	3b489506-ca26-4fa5-bb03-0c755982671a	delete	portal.delete	Delete — Client Portal	2026-09-19 07:51:59.767393+07	2026-09-28 10:08:10.668624+07	\N	office
c7cfd2f7-ffd0-4d62-8590-c052803a1e2a	89b76c24-d318-40d6-b1c3-efcc4155ebfb	update	borrowing.update	Update — Borrowing	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
0fd02137-3c24-459e-a15b-ee529adf2757	89b76c24-d318-40d6-b1c3-efcc4155ebfb	read	borrowing.read	Read — Borrowing	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
2f28af8a-26cd-4a64-877b-cbbe4605ed56	89b76c24-d318-40d6-b1c3-efcc4155ebfb	create	borrowing.create	Create — Borrowing	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
55ca2cb7-37b4-4398-97f7-6096f90472d1	66a6c9b9-637a-4b90-8427-c514bfa54cb4	create	stock_operations.create	Create — Stock Operations	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
b2476b3d-7fd7-4852-b02d-32be97c6f40d	5ceae49c-1254-48e1-9967-371c47dc39f1	create	stock_adjustments.create	Create — Stock Adjustments	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
22f816bb-eb61-4355-851e-438de4e86ef1	8e4a80e1-7d7c-4294-83af-aca71da8c1e4	update	stock_transfers.update	Update — Stock Transfers	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
feaba1c2-fe23-4649-afce-7c5152bb4816	8e4a80e1-7d7c-4294-83af-aca71da8c1e4	read	stock_transfers.read	Read — Stock Transfers	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
aae698ec-78b5-4e53-9486-302710506080	8e4a80e1-7d7c-4294-83af-aca71da8c1e4	create	stock_transfers.create	Create — Stock Transfers	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
f4dff7da-61f4-4e22-92e1-aef52e512b8a	c9e891e9-4f4a-4ae3-a3d5-a227abf53e54	update	stock_reservations.update	Update — Stock Reservations	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
67e9457e-c356-4725-a887-238f222cb96a	c9e891e9-4f4a-4ae3-a3d5-a227abf53e54	read	stock_reservations.read	Read — Stock Reservations	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
5e3bc8be-2fd4-4464-b833-becba1575ab2	c9e891e9-4f4a-4ae3-a3d5-a227abf53e54	create	stock_reservations.create	Create — Stock Reservations	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
34598bf4-3a88-49ef-8e17-89db0b60d598	6f209c38-a343-4577-9c45-01a256d6e0ad	approve	requisitions.approve	Approve — Requisitions	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
8fd00d61-629a-48ec-b5f3-ad64e790c85d	6f209c38-a343-4577-9c45-01a256d6e0ad	read	requisitions.read	Read — Requisitions	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
124a2b3b-b6fc-4509-8d06-e0fcc300020f	6f209c38-a343-4577-9c45-01a256d6e0ad	create	requisitions.create	Create — Requisitions	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
8b8f6940-05e4-4480-aa95-9d8e85cfc106	6f209c38-a343-4577-9c45-01a256d6e0ad	update	requisitions.issue	Issue — Requisitions	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	field
10a50b9f-e6ba-4b2b-9608-4fe84a272d2b	2969fa36-0edb-4d16-8778-de045f8583c4	create	purchase_receipts.create	Create — Purchase Receipts	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	office
4f7be5ba-bf77-4c07-b7bf-162a598c6f14	2969fa36-0edb-4d16-8778-de045f8583c4	read	purchase_receipts.read	Read — Purchase Receipts	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	office
a6f64b93-d8f8-409f-9f1c-d8bc54c789a6	2969fa36-0edb-4d16-8778-de045f8583c4	approve	purchase_receipts.approve	Approve — Purchase Receipts	2026-10-01 15:10:46.882116+07	2026-10-01 15:10:46.882116+07	\N	office
\.


--
-- Data for Name: reminders; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.reminders (id, created_by, title, description, due_date, due_time, priority, status, recurrence, snoozed_until, completed_at, notify_via_app, module_id, entity_name, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: role_permissions; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.role_permissions (role_id, permission_id) FROM stdin;
a32cc115-4691-4b61-b1af-7e1ff06967c5	ceaf7042-9a64-455b-8315-e872467071bb
0b0382ce-b1bf-46b5-b223-44f127cc8903	ceaf7042-9a64-455b-8315-e872467071bb
a32cc115-4691-4b61-b1af-7e1ff06967c5	95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6
0b0382ce-b1bf-46b5-b223-44f127cc8903	95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6
a32cc115-4691-4b61-b1af-7e1ff06967c5	0a8b178f-eebf-40d2-88a3-2bdc363070e7
0b0382ce-b1bf-46b5-b223-44f127cc8903	0a8b178f-eebf-40d2-88a3-2bdc363070e7
a32cc115-4691-4b61-b1af-7e1ff06967c5	b4204ac1-4dde-4cac-8045-442a310592e8
0b0382ce-b1bf-46b5-b223-44f127cc8903	b4204ac1-4dde-4cac-8045-442a310592e8
a32cc115-4691-4b61-b1af-7e1ff06967c5	8c358bff-3c3c-4063-bd87-d627fe78faec
0b0382ce-b1bf-46b5-b223-44f127cc8903	8c358bff-3c3c-4063-bd87-d627fe78faec
a32cc115-4691-4b61-b1af-7e1ff06967c5	88a8cdc2-f987-4a47-b7fc-4c094692cfee
0b0382ce-b1bf-46b5-b223-44f127cc8903	88a8cdc2-f987-4a47-b7fc-4c094692cfee
a32cc115-4691-4b61-b1af-7e1ff06967c5	6b59f038-e262-4581-a589-ec7c868b1b91
0b0382ce-b1bf-46b5-b223-44f127cc8903	6b59f038-e262-4581-a589-ec7c868b1b91
a32cc115-4691-4b61-b1af-7e1ff06967c5	06bd5a79-af32-4612-ae8f-72ee524c485b
0b0382ce-b1bf-46b5-b223-44f127cc8903	06bd5a79-af32-4612-ae8f-72ee524c485b
a32cc115-4691-4b61-b1af-7e1ff06967c5	4a964220-28ac-4d1e-a180-5ddd9f9341bb
0b0382ce-b1bf-46b5-b223-44f127cc8903	4a964220-28ac-4d1e-a180-5ddd9f9341bb
a32cc115-4691-4b61-b1af-7e1ff06967c5	4a0e6362-622e-4b78-b90c-bddfd0045a6d
0b0382ce-b1bf-46b5-b223-44f127cc8903	4a0e6362-622e-4b78-b90c-bddfd0045a6d
a32cc115-4691-4b61-b1af-7e1ff06967c5	df12706a-42b5-4a18-b7f4-b7a9c7bd93cd
0b0382ce-b1bf-46b5-b223-44f127cc8903	df12706a-42b5-4a18-b7f4-b7a9c7bd93cd
a32cc115-4691-4b61-b1af-7e1ff06967c5	d05b98c5-a427-49e8-be8b-25b038d66f1d
0b0382ce-b1bf-46b5-b223-44f127cc8903	d05b98c5-a427-49e8-be8b-25b038d66f1d
a32cc115-4691-4b61-b1af-7e1ff06967c5	7c9317e5-528d-43d9-911d-03dabbf067dc
0b0382ce-b1bf-46b5-b223-44f127cc8903	7c9317e5-528d-43d9-911d-03dabbf067dc
a32cc115-4691-4b61-b1af-7e1ff06967c5	bed20ba1-7b36-47f6-8410-d3b78f855dfb
0b0382ce-b1bf-46b5-b223-44f127cc8903	bed20ba1-7b36-47f6-8410-d3b78f855dfb
a32cc115-4691-4b61-b1af-7e1ff06967c5	377ead51-95a2-4215-9998-23f4355bd598
0b0382ce-b1bf-46b5-b223-44f127cc8903	377ead51-95a2-4215-9998-23f4355bd598
a32cc115-4691-4b61-b1af-7e1ff06967c5	9e2a1c4e-f54b-45e4-9870-3ef3260b319f
0b0382ce-b1bf-46b5-b223-44f127cc8903	9e2a1c4e-f54b-45e4-9870-3ef3260b319f
a32cc115-4691-4b61-b1af-7e1ff06967c5	e6358ed1-0cf2-473d-93d7-a0a2a71446ad
0b0382ce-b1bf-46b5-b223-44f127cc8903	e6358ed1-0cf2-473d-93d7-a0a2a71446ad
a32cc115-4691-4b61-b1af-7e1ff06967c5	baa7054c-614d-454b-8c4c-3039de8dc789
0b0382ce-b1bf-46b5-b223-44f127cc8903	baa7054c-614d-454b-8c4c-3039de8dc789
a32cc115-4691-4b61-b1af-7e1ff06967c5	a517efb9-b75d-464c-99c7-dc1838450f03
0b0382ce-b1bf-46b5-b223-44f127cc8903	a517efb9-b75d-464c-99c7-dc1838450f03
a32cc115-4691-4b61-b1af-7e1ff06967c5	3ac031f7-2eba-4f87-bac2-52807ab6d3dd
0b0382ce-b1bf-46b5-b223-44f127cc8903	3ac031f7-2eba-4f87-bac2-52807ab6d3dd
a32cc115-4691-4b61-b1af-7e1ff06967c5	b518ae3e-96f3-4a95-bb9e-e3a6bae798c9
0b0382ce-b1bf-46b5-b223-44f127cc8903	b518ae3e-96f3-4a95-bb9e-e3a6bae798c9
a32cc115-4691-4b61-b1af-7e1ff06967c5	12594e86-cbf0-4827-9c74-90c58f05e3d2
0b0382ce-b1bf-46b5-b223-44f127cc8903	12594e86-cbf0-4827-9c74-90c58f05e3d2
a32cc115-4691-4b61-b1af-7e1ff06967c5	f307bf4d-3e21-4324-96db-03671d3146f4
0b0382ce-b1bf-46b5-b223-44f127cc8903	f307bf4d-3e21-4324-96db-03671d3146f4
a32cc115-4691-4b61-b1af-7e1ff06967c5	af64e13f-4a78-4fd2-a6b6-40f3b0186791
0b0382ce-b1bf-46b5-b223-44f127cc8903	af64e13f-4a78-4fd2-a6b6-40f3b0186791
a32cc115-4691-4b61-b1af-7e1ff06967c5	5d6f9e89-7dba-4870-9e00-17ee7051ee38
0b0382ce-b1bf-46b5-b223-44f127cc8903	5d6f9e89-7dba-4870-9e00-17ee7051ee38
a32cc115-4691-4b61-b1af-7e1ff06967c5	440111f1-9d98-4315-a6ce-8dc7ad9e8d0f
0b0382ce-b1bf-46b5-b223-44f127cc8903	440111f1-9d98-4315-a6ce-8dc7ad9e8d0f
a32cc115-4691-4b61-b1af-7e1ff06967c5	688df471-43d5-44ef-8fa5-e64e1771a422
0b0382ce-b1bf-46b5-b223-44f127cc8903	688df471-43d5-44ef-8fa5-e64e1771a422
a32cc115-4691-4b61-b1af-7e1ff06967c5	d0f0c7c9-e238-4d1d-96e5-0609a4adef85
0b0382ce-b1bf-46b5-b223-44f127cc8903	d0f0c7c9-e238-4d1d-96e5-0609a4adef85
a32cc115-4691-4b61-b1af-7e1ff06967c5	6e04e3a2-ded4-4384-bbba-1851260c785d
0b0382ce-b1bf-46b5-b223-44f127cc8903	6e04e3a2-ded4-4384-bbba-1851260c785d
a32cc115-4691-4b61-b1af-7e1ff06967c5	38af85e1-43e5-4896-92c6-f15cecce50c0
0b0382ce-b1bf-46b5-b223-44f127cc8903	38af85e1-43e5-4896-92c6-f15cecce50c0
a32cc115-4691-4b61-b1af-7e1ff06967c5	778632f1-8e19-4ed0-b853-f14b4748767e
0b0382ce-b1bf-46b5-b223-44f127cc8903	778632f1-8e19-4ed0-b853-f14b4748767e
a32cc115-4691-4b61-b1af-7e1ff06967c5	45718a27-ecf5-49d4-bf60-ac7dfea0c41d
0b0382ce-b1bf-46b5-b223-44f127cc8903	45718a27-ecf5-49d4-bf60-ac7dfea0c41d
a32cc115-4691-4b61-b1af-7e1ff06967c5	2d976f18-8448-4caf-93a0-4b3bc4114f25
0b0382ce-b1bf-46b5-b223-44f127cc8903	2d976f18-8448-4caf-93a0-4b3bc4114f25
a32cc115-4691-4b61-b1af-7e1ff06967c5	13378eba-bc9d-4117-8f20-6aefce2053e3
0b0382ce-b1bf-46b5-b223-44f127cc8903	13378eba-bc9d-4117-8f20-6aefce2053e3
a32cc115-4691-4b61-b1af-7e1ff06967c5	e7dd8d59-c70e-4347-acc4-dfc4a2f411e0
0b0382ce-b1bf-46b5-b223-44f127cc8903	e7dd8d59-c70e-4347-acc4-dfc4a2f411e0
a32cc115-4691-4b61-b1af-7e1ff06967c5	023d1b96-c3d1-41e4-bcf2-7c00d5d30dec
0b0382ce-b1bf-46b5-b223-44f127cc8903	023d1b96-c3d1-41e4-bcf2-7c00d5d30dec
a32cc115-4691-4b61-b1af-7e1ff06967c5	8c46ab78-6d26-4560-adf7-cfd95c3e56e6
0b0382ce-b1bf-46b5-b223-44f127cc8903	8c46ab78-6d26-4560-adf7-cfd95c3e56e6
a32cc115-4691-4b61-b1af-7e1ff06967c5	69524835-8278-421e-accc-26e0e960cd79
0b0382ce-b1bf-46b5-b223-44f127cc8903	69524835-8278-421e-accc-26e0e960cd79
a32cc115-4691-4b61-b1af-7e1ff06967c5	baeb5037-e9bd-420a-b2a9-1c7e9d43caa6
0b0382ce-b1bf-46b5-b223-44f127cc8903	baeb5037-e9bd-420a-b2a9-1c7e9d43caa6
a32cc115-4691-4b61-b1af-7e1ff06967c5	679a16d9-08ee-41c2-97a6-c666f15538ea
0b0382ce-b1bf-46b5-b223-44f127cc8903	679a16d9-08ee-41c2-97a6-c666f15538ea
a32cc115-4691-4b61-b1af-7e1ff06967c5	c9c15eca-92ac-44b8-b8de-d6adcade3a3d
0b0382ce-b1bf-46b5-b223-44f127cc8903	c9c15eca-92ac-44b8-b8de-d6adcade3a3d
a32cc115-4691-4b61-b1af-7e1ff06967c5	752b1d9b-127a-46a6-9d1b-61fff5ea5eb8
0b0382ce-b1bf-46b5-b223-44f127cc8903	752b1d9b-127a-46a6-9d1b-61fff5ea5eb8
a32cc115-4691-4b61-b1af-7e1ff06967c5	2aed4ae1-c6d0-4219-99f1-cfd7bea3ebce
0b0382ce-b1bf-46b5-b223-44f127cc8903	2aed4ae1-c6d0-4219-99f1-cfd7bea3ebce
a32cc115-4691-4b61-b1af-7e1ff06967c5	41ef61be-1262-4659-b2af-2fdf0cd95a3f
0b0382ce-b1bf-46b5-b223-44f127cc8903	41ef61be-1262-4659-b2af-2fdf0cd95a3f
a32cc115-4691-4b61-b1af-7e1ff06967c5	1af03b49-76e3-4fa6-9672-b90546996f6e
0b0382ce-b1bf-46b5-b223-44f127cc8903	1af03b49-76e3-4fa6-9672-b90546996f6e
a32cc115-4691-4b61-b1af-7e1ff06967c5	c4d33c34-e018-4253-b32d-38eb47c741fc
0b0382ce-b1bf-46b5-b223-44f127cc8903	c4d33c34-e018-4253-b32d-38eb47c741fc
a32cc115-4691-4b61-b1af-7e1ff06967c5	0006aa12-0c5d-4236-bf4d-a111b6571f1d
0b0382ce-b1bf-46b5-b223-44f127cc8903	0006aa12-0c5d-4236-bf4d-a111b6571f1d
a32cc115-4691-4b61-b1af-7e1ff06967c5	e8dc1cde-58c4-4f02-8dad-fca5b62aa162
0b0382ce-b1bf-46b5-b223-44f127cc8903	e8dc1cde-58c4-4f02-8dad-fca5b62aa162
a32cc115-4691-4b61-b1af-7e1ff06967c5	a1a8ce6d-25b0-4073-9fc5-46a7c930d2fb
0b0382ce-b1bf-46b5-b223-44f127cc8903	a1a8ce6d-25b0-4073-9fc5-46a7c930d2fb
a32cc115-4691-4b61-b1af-7e1ff06967c5	4cefb09a-623b-4fcd-b7ec-8367e934c52b
0b0382ce-b1bf-46b5-b223-44f127cc8903	4cefb09a-623b-4fcd-b7ec-8367e934c52b
a32cc115-4691-4b61-b1af-7e1ff06967c5	99e8db00-1f05-4675-a310-a2757c13babf
0b0382ce-b1bf-46b5-b223-44f127cc8903	99e8db00-1f05-4675-a310-a2757c13babf
a32cc115-4691-4b61-b1af-7e1ff06967c5	dca667b5-61dd-4798-b54f-6fee5954389b
0b0382ce-b1bf-46b5-b223-44f127cc8903	dca667b5-61dd-4798-b54f-6fee5954389b
a32cc115-4691-4b61-b1af-7e1ff06967c5	5f606118-814e-4f12-a6d4-a1bff6947a9a
0b0382ce-b1bf-46b5-b223-44f127cc8903	5f606118-814e-4f12-a6d4-a1bff6947a9a
a32cc115-4691-4b61-b1af-7e1ff06967c5	99db7bf7-7765-4ee4-8010-4366100e4713
0b0382ce-b1bf-46b5-b223-44f127cc8903	99db7bf7-7765-4ee4-8010-4366100e4713
a32cc115-4691-4b61-b1af-7e1ff06967c5	19de45f6-b61c-4d5c-99c2-171ed41b42ec
0b0382ce-b1bf-46b5-b223-44f127cc8903	19de45f6-b61c-4d5c-99c2-171ed41b42ec
a32cc115-4691-4b61-b1af-7e1ff06967c5	a66beba7-8852-4375-b924-0a9691239c41
0b0382ce-b1bf-46b5-b223-44f127cc8903	a66beba7-8852-4375-b924-0a9691239c41
a32cc115-4691-4b61-b1af-7e1ff06967c5	445fd87d-f867-4ae3-bcbb-57b8ad75705c
0b0382ce-b1bf-46b5-b223-44f127cc8903	445fd87d-f867-4ae3-bcbb-57b8ad75705c
a32cc115-4691-4b61-b1af-7e1ff06967c5	7eed8d65-ca0a-4706-82ff-c4928798d92b
0b0382ce-b1bf-46b5-b223-44f127cc8903	7eed8d65-ca0a-4706-82ff-c4928798d92b
a32cc115-4691-4b61-b1af-7e1ff06967c5	5d925764-2b0d-4b2f-8be6-44bae4783616
0b0382ce-b1bf-46b5-b223-44f127cc8903	5d925764-2b0d-4b2f-8be6-44bae4783616
a32cc115-4691-4b61-b1af-7e1ff06967c5	09f0619c-c00c-44d4-9be0-5b57d9d51493
0b0382ce-b1bf-46b5-b223-44f127cc8903	09f0619c-c00c-44d4-9be0-5b57d9d51493
a32cc115-4691-4b61-b1af-7e1ff06967c5	672df833-5aaa-48e8-822b-80a4075326f8
0b0382ce-b1bf-46b5-b223-44f127cc8903	672df833-5aaa-48e8-822b-80a4075326f8
a32cc115-4691-4b61-b1af-7e1ff06967c5	2677ccfb-8342-47a9-bbab-e9b1702f4da1
0b0382ce-b1bf-46b5-b223-44f127cc8903	2677ccfb-8342-47a9-bbab-e9b1702f4da1
a32cc115-4691-4b61-b1af-7e1ff06967c5	4e9e5fa0-c8d9-4d1b-a78b-c1d14954f219
0b0382ce-b1bf-46b5-b223-44f127cc8903	4e9e5fa0-c8d9-4d1b-a78b-c1d14954f219
a32cc115-4691-4b61-b1af-7e1ff06967c5	469ab036-8a36-43ce-ac0a-c7f97c497711
0b0382ce-b1bf-46b5-b223-44f127cc8903	469ab036-8a36-43ce-ac0a-c7f97c497711
a32cc115-4691-4b61-b1af-7e1ff06967c5	dac53e04-dbfa-4c67-b489-c48a7740574a
0b0382ce-b1bf-46b5-b223-44f127cc8903	dac53e04-dbfa-4c67-b489-c48a7740574a
a32cc115-4691-4b61-b1af-7e1ff06967c5	1c0303f6-442e-43cb-92f7-803b649393a6
0b0382ce-b1bf-46b5-b223-44f127cc8903	1c0303f6-442e-43cb-92f7-803b649393a6
a32cc115-4691-4b61-b1af-7e1ff06967c5	65505ccd-691c-47e6-bcd8-044523eac6c9
0b0382ce-b1bf-46b5-b223-44f127cc8903	65505ccd-691c-47e6-bcd8-044523eac6c9
a32cc115-4691-4b61-b1af-7e1ff06967c5	e91ba03c-09b3-4b39-a3f9-b9130ab8fe92
0b0382ce-b1bf-46b5-b223-44f127cc8903	e91ba03c-09b3-4b39-a3f9-b9130ab8fe92
a32cc115-4691-4b61-b1af-7e1ff06967c5	34b853f5-2754-4439-9548-66b28eb8d9c0
0b0382ce-b1bf-46b5-b223-44f127cc8903	34b853f5-2754-4439-9548-66b28eb8d9c0
a32cc115-4691-4b61-b1af-7e1ff06967c5	f75c638a-113e-4eb1-8193-047886a08991
0b0382ce-b1bf-46b5-b223-44f127cc8903	f75c638a-113e-4eb1-8193-047886a08991
a32cc115-4691-4b61-b1af-7e1ff06967c5	e0e0529d-e340-43b4-b019-04047b72a223
0b0382ce-b1bf-46b5-b223-44f127cc8903	e0e0529d-e340-43b4-b019-04047b72a223
a32cc115-4691-4b61-b1af-7e1ff06967c5	7ec1d604-c785-4ae6-8d7d-103e0b632cc1
0b0382ce-b1bf-46b5-b223-44f127cc8903	7ec1d604-c785-4ae6-8d7d-103e0b632cc1
a32cc115-4691-4b61-b1af-7e1ff06967c5	1fd99930-93e1-4c94-a4af-0c0e48b07084
0b0382ce-b1bf-46b5-b223-44f127cc8903	1fd99930-93e1-4c94-a4af-0c0e48b07084
a32cc115-4691-4b61-b1af-7e1ff06967c5	fd977c34-3179-4c0e-b992-dd8def119d11
0b0382ce-b1bf-46b5-b223-44f127cc8903	fd977c34-3179-4c0e-b992-dd8def119d11
a32cc115-4691-4b61-b1af-7e1ff06967c5	b93b4c04-6c00-4db1-a9af-1f2bf09d55a2
0b0382ce-b1bf-46b5-b223-44f127cc8903	b93b4c04-6c00-4db1-a9af-1f2bf09d55a2
a32cc115-4691-4b61-b1af-7e1ff06967c5	e309138f-a2dd-402c-a22f-c9dced713662
0b0382ce-b1bf-46b5-b223-44f127cc8903	e309138f-a2dd-402c-a22f-c9dced713662
a32cc115-4691-4b61-b1af-7e1ff06967c5	fe485c12-6103-4dbf-a9ea-f3b678e59338
0b0382ce-b1bf-46b5-b223-44f127cc8903	fe485c12-6103-4dbf-a9ea-f3b678e59338
a32cc115-4691-4b61-b1af-7e1ff06967c5	0f33f26a-0b8d-4017-8f75-75f5fb1d516c
0b0382ce-b1bf-46b5-b223-44f127cc8903	0f33f26a-0b8d-4017-8f75-75f5fb1d516c
a32cc115-4691-4b61-b1af-7e1ff06967c5	894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4
0b0382ce-b1bf-46b5-b223-44f127cc8903	894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4
a32cc115-4691-4b61-b1af-7e1ff06967c5	4104d86b-6f99-46d1-a772-18704fe81bbc
0b0382ce-b1bf-46b5-b223-44f127cc8903	4104d86b-6f99-46d1-a772-18704fe81bbc
a32cc115-4691-4b61-b1af-7e1ff06967c5	fd7d7327-59d5-45d2-86dd-adf4795d1806
0b0382ce-b1bf-46b5-b223-44f127cc8903	fd7d7327-59d5-45d2-86dd-adf4795d1806
a32cc115-4691-4b61-b1af-7e1ff06967c5	8cca3fa9-21ff-4db6-a197-626511bf5d66
0b0382ce-b1bf-46b5-b223-44f127cc8903	8cca3fa9-21ff-4db6-a197-626511bf5d66
a32cc115-4691-4b61-b1af-7e1ff06967c5	9fce335f-fd0c-44da-8597-fdfb8f88a84a
0b0382ce-b1bf-46b5-b223-44f127cc8903	9fce335f-fd0c-44da-8597-fdfb8f88a84a
a32cc115-4691-4b61-b1af-7e1ff06967c5	437e9157-c0cd-47bd-b8c1-196ba4d6826e
0b0382ce-b1bf-46b5-b223-44f127cc8903	437e9157-c0cd-47bd-b8c1-196ba4d6826e
a32cc115-4691-4b61-b1af-7e1ff06967c5	09931e03-3d69-4093-bd45-b11145345dc9
0b0382ce-b1bf-46b5-b223-44f127cc8903	09931e03-3d69-4093-bd45-b11145345dc9
a32cc115-4691-4b61-b1af-7e1ff06967c5	38c60a8d-018b-4523-8119-d05e73036d74
0b0382ce-b1bf-46b5-b223-44f127cc8903	38c60a8d-018b-4523-8119-d05e73036d74
a32cc115-4691-4b61-b1af-7e1ff06967c5	0a4b6173-fbf2-447d-98f4-3532c089bf7b
0b0382ce-b1bf-46b5-b223-44f127cc8903	0a4b6173-fbf2-447d-98f4-3532c089bf7b
a32cc115-4691-4b61-b1af-7e1ff06967c5	d12d90bf-d709-4e3d-b986-3efbc29f6615
0b0382ce-b1bf-46b5-b223-44f127cc8903	d12d90bf-d709-4e3d-b986-3efbc29f6615
a32cc115-4691-4b61-b1af-7e1ff06967c5	e01f98bb-91e7-4096-b058-a0aef12cb3d9
0b0382ce-b1bf-46b5-b223-44f127cc8903	e01f98bb-91e7-4096-b058-a0aef12cb3d9
a32cc115-4691-4b61-b1af-7e1ff06967c5	4f380978-ec8d-4f58-b4b0-fe0c6019fad3
0b0382ce-b1bf-46b5-b223-44f127cc8903	4f380978-ec8d-4f58-b4b0-fe0c6019fad3
a32cc115-4691-4b61-b1af-7e1ff06967c5	cb32497d-7e2c-4e2c-b846-cb635fd3425c
0b0382ce-b1bf-46b5-b223-44f127cc8903	cb32497d-7e2c-4e2c-b846-cb635fd3425c
a32cc115-4691-4b61-b1af-7e1ff06967c5	86c49863-3192-4f8b-8b9e-af2e7d2c3c01
0b0382ce-b1bf-46b5-b223-44f127cc8903	86c49863-3192-4f8b-8b9e-af2e7d2c3c01
a32cc115-4691-4b61-b1af-7e1ff06967c5	a6b9c320-9c9a-49a9-b903-768754e80d02
0b0382ce-b1bf-46b5-b223-44f127cc8903	a6b9c320-9c9a-49a9-b903-768754e80d02
a32cc115-4691-4b61-b1af-7e1ff06967c5	9f5dac93-d82b-4436-92c6-2538ffc39af9
0b0382ce-b1bf-46b5-b223-44f127cc8903	9f5dac93-d82b-4436-92c6-2538ffc39af9
a32cc115-4691-4b61-b1af-7e1ff06967c5	169fe3e1-718e-4ed2-9fbf-abe3ea0519d6
0b0382ce-b1bf-46b5-b223-44f127cc8903	169fe3e1-718e-4ed2-9fbf-abe3ea0519d6
a32cc115-4691-4b61-b1af-7e1ff06967c5	a02d9dc8-3cae-4b71-b915-60b7f31e5244
0b0382ce-b1bf-46b5-b223-44f127cc8903	a02d9dc8-3cae-4b71-b915-60b7f31e5244
a32cc115-4691-4b61-b1af-7e1ff06967c5	a10e6d2f-e2e5-4667-a602-9e06167d7e32
0b0382ce-b1bf-46b5-b223-44f127cc8903	a10e6d2f-e2e5-4667-a602-9e06167d7e32
a32cc115-4691-4b61-b1af-7e1ff06967c5	3742ce1a-7212-485e-81a1-8cf46e845726
0b0382ce-b1bf-46b5-b223-44f127cc8903	3742ce1a-7212-485e-81a1-8cf46e845726
a32cc115-4691-4b61-b1af-7e1ff06967c5	05a7af3d-1c18-4762-ba12-b5e845a1bd4c
0b0382ce-b1bf-46b5-b223-44f127cc8903	05a7af3d-1c18-4762-ba12-b5e845a1bd4c
a32cc115-4691-4b61-b1af-7e1ff06967c5	59dce4b4-0f92-4786-a37e-5da6e6b18938
0b0382ce-b1bf-46b5-b223-44f127cc8903	59dce4b4-0f92-4786-a37e-5da6e6b18938
a32cc115-4691-4b61-b1af-7e1ff06967c5	53a7dbc5-c620-4ecb-93c7-2ee461410db9
0b0382ce-b1bf-46b5-b223-44f127cc8903	53a7dbc5-c620-4ecb-93c7-2ee461410db9
a32cc115-4691-4b61-b1af-7e1ff06967c5	e8d4223e-cd3a-46c6-8230-5fc68d2c132a
0b0382ce-b1bf-46b5-b223-44f127cc8903	e8d4223e-cd3a-46c6-8230-5fc68d2c132a
a32cc115-4691-4b61-b1af-7e1ff06967c5	1a5ab2a6-6f39-4a31-b552-d41f06e6a963
0b0382ce-b1bf-46b5-b223-44f127cc8903	1a5ab2a6-6f39-4a31-b552-d41f06e6a963
a32cc115-4691-4b61-b1af-7e1ff06967c5	44aaca4f-9ce4-4374-94ca-a516a0eda7fb
0b0382ce-b1bf-46b5-b223-44f127cc8903	44aaca4f-9ce4-4374-94ca-a516a0eda7fb
a32cc115-4691-4b61-b1af-7e1ff06967c5	36a34680-bb94-4ab4-9641-6de6754dfad1
0b0382ce-b1bf-46b5-b223-44f127cc8903	36a34680-bb94-4ab4-9641-6de6754dfad1
a32cc115-4691-4b61-b1af-7e1ff06967c5	d259fe09-f337-4620-89a0-78c28e0fe680
0b0382ce-b1bf-46b5-b223-44f127cc8903	d259fe09-f337-4620-89a0-78c28e0fe680
a32cc115-4691-4b61-b1af-7e1ff06967c5	5487a5c5-b102-450f-87d4-0bbfc5550691
0b0382ce-b1bf-46b5-b223-44f127cc8903	5487a5c5-b102-450f-87d4-0bbfc5550691
a32cc115-4691-4b61-b1af-7e1ff06967c5	2ace8c0c-a6ef-47b7-8d5d-e90777807d5c
0b0382ce-b1bf-46b5-b223-44f127cc8903	2ace8c0c-a6ef-47b7-8d5d-e90777807d5c
0b0382ce-b1bf-46b5-b223-44f127cc8903	27bd0758-96f9-49ab-89de-11f6b072cdbb
a32cc115-4691-4b61-b1af-7e1ff06967c5	720b1026-2f86-4115-be94-349cdb73e219
0b0382ce-b1bf-46b5-b223-44f127cc8903	720b1026-2f86-4115-be94-349cdb73e219
0b0382ce-b1bf-46b5-b223-44f127cc8903	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
a32cc115-4691-4b61-b1af-7e1ff06967c5	de4ef431-4d73-48c6-8123-260627e43ad2
0b0382ce-b1bf-46b5-b223-44f127cc8903	de4ef431-4d73-48c6-8123-260627e43ad2
a32cc115-4691-4b61-b1af-7e1ff06967c5	d67873b7-8a5d-4e2f-b942-1a7b50e4edda
0b0382ce-b1bf-46b5-b223-44f127cc8903	d67873b7-8a5d-4e2f-b942-1a7b50e4edda
a32cc115-4691-4b61-b1af-7e1ff06967c5	2e1a411b-b8f5-4935-8d4c-aebe98a91cfc
0b0382ce-b1bf-46b5-b223-44f127cc8903	2e1a411b-b8f5-4935-8d4c-aebe98a91cfc
a32cc115-4691-4b61-b1af-7e1ff06967c5	1b2d135b-7ede-4cfd-8a05-c9e9f75aa595
0b0382ce-b1bf-46b5-b223-44f127cc8903	1b2d135b-7ede-4cfd-8a05-c9e9f75aa595
a32cc115-4691-4b61-b1af-7e1ff06967c5	d2f9857e-bc79-4b27-be78-37f0231c4fdd
0b0382ce-b1bf-46b5-b223-44f127cc8903	d2f9857e-bc79-4b27-be78-37f0231c4fdd
a32cc115-4691-4b61-b1af-7e1ff06967c5	945a5219-0848-47e8-9ada-9f786acbbb77
0b0382ce-b1bf-46b5-b223-44f127cc8903	945a5219-0848-47e8-9ada-9f786acbbb77
a32cc115-4691-4b61-b1af-7e1ff06967c5	b8bad001-b0cf-4a04-b05d-3c1ce079d1bb
0b0382ce-b1bf-46b5-b223-44f127cc8903	b8bad001-b0cf-4a04-b05d-3c1ce079d1bb
a32cc115-4691-4b61-b1af-7e1ff06967c5	ca37f3cd-ce59-4c00-b585-490f0e107c37
0b0382ce-b1bf-46b5-b223-44f127cc8903	ca37f3cd-ce59-4c00-b585-490f0e107c37
a32cc115-4691-4b61-b1af-7e1ff06967c5	57cf9c46-3e8c-4084-a01a-16dc5346906c
0b0382ce-b1bf-46b5-b223-44f127cc8903	57cf9c46-3e8c-4084-a01a-16dc5346906c
a32cc115-4691-4b61-b1af-7e1ff06967c5	b1d6dfe8-25f8-4a4c-a952-63e195a0e8da
0b0382ce-b1bf-46b5-b223-44f127cc8903	b1d6dfe8-25f8-4a4c-a952-63e195a0e8da
a32cc115-4691-4b61-b1af-7e1ff06967c5	08330d0a-bd9d-4fdf-a357-4af01190d255
0b0382ce-b1bf-46b5-b223-44f127cc8903	08330d0a-bd9d-4fdf-a357-4af01190d255
a32cc115-4691-4b61-b1af-7e1ff06967c5	483a9834-45e2-49eb-86bb-3438622657e8
0b0382ce-b1bf-46b5-b223-44f127cc8903	483a9834-45e2-49eb-86bb-3438622657e8
764aa17c-a204-455f-a9af-70b63b665da7	ceaf7042-9a64-455b-8315-e872467071bb
764aa17c-a204-455f-a9af-70b63b665da7	95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6
764aa17c-a204-455f-a9af-70b63b665da7	0a8b178f-eebf-40d2-88a3-2bdc363070e7
764aa17c-a204-455f-a9af-70b63b665da7	b4204ac1-4dde-4cac-8045-442a310592e8
764aa17c-a204-455f-a9af-70b63b665da7	8c358bff-3c3c-4063-bd87-d627fe78faec
764aa17c-a204-455f-a9af-70b63b665da7	88a8cdc2-f987-4a47-b7fc-4c094692cfee
764aa17c-a204-455f-a9af-70b63b665da7	6b59f038-e262-4581-a589-ec7c868b1b91
764aa17c-a204-455f-a9af-70b63b665da7	06bd5a79-af32-4612-ae8f-72ee524c485b
764aa17c-a204-455f-a9af-70b63b665da7	4a964220-28ac-4d1e-a180-5ddd9f9341bb
764aa17c-a204-455f-a9af-70b63b665da7	4a0e6362-622e-4b78-b90c-bddfd0045a6d
764aa17c-a204-455f-a9af-70b63b665da7	df12706a-42b5-4a18-b7f4-b7a9c7bd93cd
764aa17c-a204-455f-a9af-70b63b665da7	d05b98c5-a427-49e8-be8b-25b038d66f1d
764aa17c-a204-455f-a9af-70b63b665da7	7c9317e5-528d-43d9-911d-03dabbf067dc
764aa17c-a204-455f-a9af-70b63b665da7	bed20ba1-7b36-47f6-8410-d3b78f855dfb
764aa17c-a204-455f-a9af-70b63b665da7	377ead51-95a2-4215-9998-23f4355bd598
764aa17c-a204-455f-a9af-70b63b665da7	9e2a1c4e-f54b-45e4-9870-3ef3260b319f
764aa17c-a204-455f-a9af-70b63b665da7	e6358ed1-0cf2-473d-93d7-a0a2a71446ad
764aa17c-a204-455f-a9af-70b63b665da7	baa7054c-614d-454b-8c4c-3039de8dc789
764aa17c-a204-455f-a9af-70b63b665da7	a517efb9-b75d-464c-99c7-dc1838450f03
764aa17c-a204-455f-a9af-70b63b665da7	3ac031f7-2eba-4f87-bac2-52807ab6d3dd
764aa17c-a204-455f-a9af-70b63b665da7	b518ae3e-96f3-4a95-bb9e-e3a6bae798c9
764aa17c-a204-455f-a9af-70b63b665da7	12594e86-cbf0-4827-9c74-90c58f05e3d2
764aa17c-a204-455f-a9af-70b63b665da7	f307bf4d-3e21-4324-96db-03671d3146f4
764aa17c-a204-455f-a9af-70b63b665da7	af64e13f-4a78-4fd2-a6b6-40f3b0186791
764aa17c-a204-455f-a9af-70b63b665da7	5d6f9e89-7dba-4870-9e00-17ee7051ee38
764aa17c-a204-455f-a9af-70b63b665da7	440111f1-9d98-4315-a6ce-8dc7ad9e8d0f
764aa17c-a204-455f-a9af-70b63b665da7	688df471-43d5-44ef-8fa5-e64e1771a422
764aa17c-a204-455f-a9af-70b63b665da7	d0f0c7c9-e238-4d1d-96e5-0609a4adef85
764aa17c-a204-455f-a9af-70b63b665da7	6e04e3a2-ded4-4384-bbba-1851260c785d
764aa17c-a204-455f-a9af-70b63b665da7	38af85e1-43e5-4896-92c6-f15cecce50c0
764aa17c-a204-455f-a9af-70b63b665da7	778632f1-8e19-4ed0-b853-f14b4748767e
764aa17c-a204-455f-a9af-70b63b665da7	45718a27-ecf5-49d4-bf60-ac7dfea0c41d
764aa17c-a204-455f-a9af-70b63b665da7	8c46ab78-6d26-4560-adf7-cfd95c3e56e6
764aa17c-a204-455f-a9af-70b63b665da7	2aed4ae1-c6d0-4219-99f1-cfd7bea3ebce
764aa17c-a204-455f-a9af-70b63b665da7	a1a8ce6d-25b0-4073-9fc5-46a7c930d2fb
764aa17c-a204-455f-a9af-70b63b665da7	99e8db00-1f05-4675-a310-a2757c13babf
764aa17c-a204-455f-a9af-70b63b665da7	dca667b5-61dd-4798-b54f-6fee5954389b
764aa17c-a204-455f-a9af-70b63b665da7	5f606118-814e-4f12-a6d4-a1bff6947a9a
764aa17c-a204-455f-a9af-70b63b665da7	99db7bf7-7765-4ee4-8010-4366100e4713
764aa17c-a204-455f-a9af-70b63b665da7	19de45f6-b61c-4d5c-99c2-171ed41b42ec
764aa17c-a204-455f-a9af-70b63b665da7	a66beba7-8852-4375-b924-0a9691239c41
764aa17c-a204-455f-a9af-70b63b665da7	445fd87d-f867-4ae3-bcbb-57b8ad75705c
764aa17c-a204-455f-a9af-70b63b665da7	7eed8d65-ca0a-4706-82ff-c4928798d92b
764aa17c-a204-455f-a9af-70b63b665da7	5d925764-2b0d-4b2f-8be6-44bae4783616
764aa17c-a204-455f-a9af-70b63b665da7	09f0619c-c00c-44d4-9be0-5b57d9d51493
764aa17c-a204-455f-a9af-70b63b665da7	672df833-5aaa-48e8-822b-80a4075326f8
764aa17c-a204-455f-a9af-70b63b665da7	2677ccfb-8342-47a9-bbab-e9b1702f4da1
764aa17c-a204-455f-a9af-70b63b665da7	4e9e5fa0-c8d9-4d1b-a78b-c1d14954f219
764aa17c-a204-455f-a9af-70b63b665da7	469ab036-8a36-43ce-ac0a-c7f97c497711
764aa17c-a204-455f-a9af-70b63b665da7	dac53e04-dbfa-4c67-b489-c48a7740574a
764aa17c-a204-455f-a9af-70b63b665da7	1c0303f6-442e-43cb-92f7-803b649393a6
764aa17c-a204-455f-a9af-70b63b665da7	65505ccd-691c-47e6-bcd8-044523eac6c9
764aa17c-a204-455f-a9af-70b63b665da7	e91ba03c-09b3-4b39-a3f9-b9130ab8fe92
764aa17c-a204-455f-a9af-70b63b665da7	34b853f5-2754-4439-9548-66b28eb8d9c0
764aa17c-a204-455f-a9af-70b63b665da7	f75c638a-113e-4eb1-8193-047886a08991
764aa17c-a204-455f-a9af-70b63b665da7	e0e0529d-e340-43b4-b019-04047b72a223
764aa17c-a204-455f-a9af-70b63b665da7	7ec1d604-c785-4ae6-8d7d-103e0b632cc1
764aa17c-a204-455f-a9af-70b63b665da7	1fd99930-93e1-4c94-a4af-0c0e48b07084
764aa17c-a204-455f-a9af-70b63b665da7	fd977c34-3179-4c0e-b992-dd8def119d11
764aa17c-a204-455f-a9af-70b63b665da7	b93b4c04-6c00-4db1-a9af-1f2bf09d55a2
764aa17c-a204-455f-a9af-70b63b665da7	e309138f-a2dd-402c-a22f-c9dced713662
764aa17c-a204-455f-a9af-70b63b665da7	fe485c12-6103-4dbf-a9ea-f3b678e59338
764aa17c-a204-455f-a9af-70b63b665da7	0f33f26a-0b8d-4017-8f75-75f5fb1d516c
764aa17c-a204-455f-a9af-70b63b665da7	894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4
764aa17c-a204-455f-a9af-70b63b665da7	4104d86b-6f99-46d1-a772-18704fe81bbc
764aa17c-a204-455f-a9af-70b63b665da7	fd7d7327-59d5-45d2-86dd-adf4795d1806
764aa17c-a204-455f-a9af-70b63b665da7	8cca3fa9-21ff-4db6-a197-626511bf5d66
764aa17c-a204-455f-a9af-70b63b665da7	9fce335f-fd0c-44da-8597-fdfb8f88a84a
764aa17c-a204-455f-a9af-70b63b665da7	437e9157-c0cd-47bd-b8c1-196ba4d6826e
764aa17c-a204-455f-a9af-70b63b665da7	09931e03-3d69-4093-bd45-b11145345dc9
764aa17c-a204-455f-a9af-70b63b665da7	0a4b6173-fbf2-447d-98f4-3532c089bf7b
764aa17c-a204-455f-a9af-70b63b665da7	86c49863-3192-4f8b-8b9e-af2e7d2c3c01
764aa17c-a204-455f-a9af-70b63b665da7	9f5dac93-d82b-4436-92c6-2538ffc39af9
764aa17c-a204-455f-a9af-70b63b665da7	169fe3e1-718e-4ed2-9fbf-abe3ea0519d6
764aa17c-a204-455f-a9af-70b63b665da7	a02d9dc8-3cae-4b71-b915-60b7f31e5244
764aa17c-a204-455f-a9af-70b63b665da7	a10e6d2f-e2e5-4667-a602-9e06167d7e32
764aa17c-a204-455f-a9af-70b63b665da7	3742ce1a-7212-485e-81a1-8cf46e845726
764aa17c-a204-455f-a9af-70b63b665da7	05a7af3d-1c18-4762-ba12-b5e845a1bd4c
764aa17c-a204-455f-a9af-70b63b665da7	59dce4b4-0f92-4786-a37e-5da6e6b18938
764aa17c-a204-455f-a9af-70b63b665da7	53a7dbc5-c620-4ecb-93c7-2ee461410db9
764aa17c-a204-455f-a9af-70b63b665da7	e8d4223e-cd3a-46c6-8230-5fc68d2c132a
764aa17c-a204-455f-a9af-70b63b665da7	1a5ab2a6-6f39-4a31-b552-d41f06e6a963
764aa17c-a204-455f-a9af-70b63b665da7	44aaca4f-9ce4-4374-94ca-a516a0eda7fb
764aa17c-a204-455f-a9af-70b63b665da7	36a34680-bb94-4ab4-9641-6de6754dfad1
764aa17c-a204-455f-a9af-70b63b665da7	d259fe09-f337-4620-89a0-78c28e0fe680
764aa17c-a204-455f-a9af-70b63b665da7	5487a5c5-b102-450f-87d4-0bbfc5550691
764aa17c-a204-455f-a9af-70b63b665da7	2ace8c0c-a6ef-47b7-8d5d-e90777807d5c
764aa17c-a204-455f-a9af-70b63b665da7	720b1026-2f86-4115-be94-349cdb73e219
764aa17c-a204-455f-a9af-70b63b665da7	de4ef431-4d73-48c6-8123-260627e43ad2
764aa17c-a204-455f-a9af-70b63b665da7	d67873b7-8a5d-4e2f-b942-1a7b50e4edda
764aa17c-a204-455f-a9af-70b63b665da7	2e1a411b-b8f5-4935-8d4c-aebe98a91cfc
764aa17c-a204-455f-a9af-70b63b665da7	1b2d135b-7ede-4cfd-8a05-c9e9f75aa595
764aa17c-a204-455f-a9af-70b63b665da7	d2f9857e-bc79-4b27-be78-37f0231c4fdd
764aa17c-a204-455f-a9af-70b63b665da7	945a5219-0848-47e8-9ada-9f786acbbb77
764aa17c-a204-455f-a9af-70b63b665da7	b8bad001-b0cf-4a04-b05d-3c1ce079d1bb
764aa17c-a204-455f-a9af-70b63b665da7	ca37f3cd-ce59-4c00-b585-490f0e107c37
764aa17c-a204-455f-a9af-70b63b665da7	57cf9c46-3e8c-4084-a01a-16dc5346906c
764aa17c-a204-455f-a9af-70b63b665da7	b1d6dfe8-25f8-4a4c-a952-63e195a0e8da
764aa17c-a204-455f-a9af-70b63b665da7	08330d0a-bd9d-4fdf-a357-4af01190d255
764aa17c-a204-455f-a9af-70b63b665da7	483a9834-45e2-49eb-86bb-3438622657e8
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	88a8cdc2-f987-4a47-b7fc-4c094692cfee
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	df12706a-42b5-4a18-b7f4-b7a9c7bd93cd
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e6358ed1-0cf2-473d-93d7-a0a2a71446ad
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	12594e86-cbf0-4827-9c74-90c58f05e3d2
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	440111f1-9d98-4315-a6ce-8dc7ad9e8d0f
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	778632f1-8e19-4ed0-b853-f14b4748767e
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2d976f18-8448-4caf-93a0-4b3bc4114f25
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	13378eba-bc9d-4117-8f20-6aefce2053e3
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e7dd8d59-c70e-4347-acc4-dfc4a2f411e0
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	023d1b96-c3d1-41e4-bcf2-7c00d5d30dec
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	8c46ab78-6d26-4560-adf7-cfd95c3e56e6
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	69524835-8278-421e-accc-26e0e960cd79
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	679a16d9-08ee-41c2-97a6-c666f15538ea
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2aed4ae1-c6d0-4219-99f1-cfd7bea3ebce
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	1af03b49-76e3-4fa6-9672-b90546996f6e
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	c4d33c34-e018-4253-b32d-38eb47c741fc
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	0006aa12-0c5d-4236-bf4d-a111b6571f1d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e8dc1cde-58c4-4f02-8dad-fca5b62aa162
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a1a8ce6d-25b0-4073-9fc5-46a7c930d2fb
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	4cefb09a-623b-4fcd-b7ec-8367e934c52b
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	99db7bf7-7765-4ee4-8010-4366100e4713
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	5d925764-2b0d-4b2f-8be6-44bae4783616
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	469ab036-8a36-43ce-ac0a-c7f97c497711
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	34b853f5-2754-4439-9548-66b28eb8d9c0
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	fd977c34-3179-4c0e-b992-dd8def119d11
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	437e9157-c0cd-47bd-b8c1-196ba4d6826e
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a02d9dc8-3cae-4b71-b915-60b7f31e5244
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	3742ce1a-7212-485e-81a1-8cf46e845726
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	53a7dbc5-c620-4ecb-93c7-2ee461410db9
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	d259fe09-f337-4620-89a0-78c28e0fe680
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2ace8c0c-a6ef-47b7-8d5d-e90777807d5c
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	de4ef431-4d73-48c6-8123-260627e43ad2
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	d67873b7-8a5d-4e2f-b942-1a7b50e4edda
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2e1a411b-b8f5-4935-8d4c-aebe98a91cfc
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	1b2d135b-7ede-4cfd-8a05-c9e9f75aa595
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	d2f9857e-bc79-4b27-be78-37f0231c4fdd
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	945a5219-0848-47e8-9ada-9f786acbbb77
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b8bad001-b0cf-4a04-b05d-3c1ce079d1bb
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	ca37f3cd-ce59-4c00-b585-490f0e107c37
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	08330d0a-bd9d-4fdf-a357-4af01190d255
ad8c119e-b5cc-425e-b688-9dab3e1079ca	95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6
ad8c119e-b5cc-425e-b688-9dab3e1079ca	6b59f038-e262-4581-a589-ec7c868b1b91
ad8c119e-b5cc-425e-b688-9dab3e1079ca	88a8cdc2-f987-4a47-b7fc-4c094692cfee
ad8c119e-b5cc-425e-b688-9dab3e1079ca	d05b98c5-a427-49e8-be8b-25b038d66f1d
ad8c119e-b5cc-425e-b688-9dab3e1079ca	df12706a-42b5-4a18-b7f4-b7a9c7bd93cd
ad8c119e-b5cc-425e-b688-9dab3e1079ca	baa7054c-614d-454b-8c4c-3039de8dc789
ad8c119e-b5cc-425e-b688-9dab3e1079ca	e6358ed1-0cf2-473d-93d7-a0a2a71446ad
ad8c119e-b5cc-425e-b688-9dab3e1079ca	f307bf4d-3e21-4324-96db-03671d3146f4
ad8c119e-b5cc-425e-b688-9dab3e1079ca	12594e86-cbf0-4827-9c74-90c58f05e3d2
ad8c119e-b5cc-425e-b688-9dab3e1079ca	688df471-43d5-44ef-8fa5-e64e1771a422
ad8c119e-b5cc-425e-b688-9dab3e1079ca	440111f1-9d98-4315-a6ce-8dc7ad9e8d0f
ad8c119e-b5cc-425e-b688-9dab3e1079ca	45718a27-ecf5-49d4-bf60-ac7dfea0c41d
ad8c119e-b5cc-425e-b688-9dab3e1079ca	778632f1-8e19-4ed0-b853-f14b4748767e
ad8c119e-b5cc-425e-b688-9dab3e1079ca	41ef61be-1262-4659-b2af-2fdf0cd95a3f
ad8c119e-b5cc-425e-b688-9dab3e1079ca	2aed4ae1-c6d0-4219-99f1-cfd7bea3ebce
ad8c119e-b5cc-425e-b688-9dab3e1079ca	19de45f6-b61c-4d5c-99c2-171ed41b42ec
ad8c119e-b5cc-425e-b688-9dab3e1079ca	99db7bf7-7765-4ee4-8010-4366100e4713
ad8c119e-b5cc-425e-b688-9dab3e1079ca	09f0619c-c00c-44d4-9be0-5b57d9d51493
ad8c119e-b5cc-425e-b688-9dab3e1079ca	5d925764-2b0d-4b2f-8be6-44bae4783616
ad8c119e-b5cc-425e-b688-9dab3e1079ca	dac53e04-dbfa-4c67-b489-c48a7740574a
ad8c119e-b5cc-425e-b688-9dab3e1079ca	469ab036-8a36-43ce-ac0a-c7f97c497711
ad8c119e-b5cc-425e-b688-9dab3e1079ca	f75c638a-113e-4eb1-8193-047886a08991
ad8c119e-b5cc-425e-b688-9dab3e1079ca	34b853f5-2754-4439-9548-66b28eb8d9c0
ad8c119e-b5cc-425e-b688-9dab3e1079ca	b93b4c04-6c00-4db1-a9af-1f2bf09d55a2
ad8c119e-b5cc-425e-b688-9dab3e1079ca	fd977c34-3179-4c0e-b992-dd8def119d11
ad8c119e-b5cc-425e-b688-9dab3e1079ca	4104d86b-6f99-46d1-a772-18704fe81bbc
ad8c119e-b5cc-425e-b688-9dab3e1079ca	894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4
ad8c119e-b5cc-425e-b688-9dab3e1079ca	437e9157-c0cd-47bd-b8c1-196ba4d6826e
ad8c119e-b5cc-425e-b688-9dab3e1079ca	e8d4223e-cd3a-46c6-8230-5fc68d2c132a
ad8c119e-b5cc-425e-b688-9dab3e1079ca	53a7dbc5-c620-4ecb-93c7-2ee461410db9
ad8c119e-b5cc-425e-b688-9dab3e1079ca	5487a5c5-b102-450f-87d4-0bbfc5550691
ad8c119e-b5cc-425e-b688-9dab3e1079ca	d259fe09-f337-4620-89a0-78c28e0fe680
ad8c119e-b5cc-425e-b688-9dab3e1079ca	483a9834-45e2-49eb-86bb-3438622657e8
ad8c119e-b5cc-425e-b688-9dab3e1079ca	08330d0a-bd9d-4fdf-a357-4af01190d255
39a43cd5-4723-4d9a-8784-2bd238aed353	95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6
39a43cd5-4723-4d9a-8784-2bd238aed353	88a8cdc2-f987-4a47-b7fc-4c094692cfee
39a43cd5-4723-4d9a-8784-2bd238aed353	df12706a-42b5-4a18-b7f4-b7a9c7bd93cd
39a43cd5-4723-4d9a-8784-2bd238aed353	e6358ed1-0cf2-473d-93d7-a0a2a71446ad
39a43cd5-4723-4d9a-8784-2bd238aed353	12594e86-cbf0-4827-9c74-90c58f05e3d2
39a43cd5-4723-4d9a-8784-2bd238aed353	440111f1-9d98-4315-a6ce-8dc7ad9e8d0f
39a43cd5-4723-4d9a-8784-2bd238aed353	778632f1-8e19-4ed0-b853-f14b4748767e
39a43cd5-4723-4d9a-8784-2bd238aed353	2aed4ae1-c6d0-4219-99f1-cfd7bea3ebce
39a43cd5-4723-4d9a-8784-2bd238aed353	99db7bf7-7765-4ee4-8010-4366100e4713
39a43cd5-4723-4d9a-8784-2bd238aed353	5d925764-2b0d-4b2f-8be6-44bae4783616
39a43cd5-4723-4d9a-8784-2bd238aed353	469ab036-8a36-43ce-ac0a-c7f97c497711
39a43cd5-4723-4d9a-8784-2bd238aed353	34b853f5-2754-4439-9548-66b28eb8d9c0
39a43cd5-4723-4d9a-8784-2bd238aed353	fd977c34-3179-4c0e-b992-dd8def119d11
39a43cd5-4723-4d9a-8784-2bd238aed353	894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4
39a43cd5-4723-4d9a-8784-2bd238aed353	437e9157-c0cd-47bd-b8c1-196ba4d6826e
39a43cd5-4723-4d9a-8784-2bd238aed353	a02d9dc8-3cae-4b71-b915-60b7f31e5244
39a43cd5-4723-4d9a-8784-2bd238aed353	53a7dbc5-c620-4ecb-93c7-2ee461410db9
39a43cd5-4723-4d9a-8784-2bd238aed353	d259fe09-f337-4620-89a0-78c28e0fe680
39a43cd5-4723-4d9a-8784-2bd238aed353	de4ef431-4d73-48c6-8123-260627e43ad2
39a43cd5-4723-4d9a-8784-2bd238aed353	b8bad001-b0cf-4a04-b05d-3c1ce079d1bb
39a43cd5-4723-4d9a-8784-2bd238aed353	08330d0a-bd9d-4fdf-a357-4af01190d255
a32cc115-4691-4b61-b1af-7e1ff06967c5	590de811-400e-42fa-9228-715a10eb5107
0b0382ce-b1bf-46b5-b223-44f127cc8903	590de811-400e-42fa-9228-715a10eb5107
764aa17c-a204-455f-a9af-70b63b665da7	590de811-400e-42fa-9228-715a10eb5107
a32cc115-4691-4b61-b1af-7e1ff06967c5	32ee5b54-4ffb-4615-b71b-8ca245ac95e4
0b0382ce-b1bf-46b5-b223-44f127cc8903	32ee5b54-4ffb-4615-b71b-8ca245ac95e4
764aa17c-a204-455f-a9af-70b63b665da7	32ee5b54-4ffb-4615-b71b-8ca245ac95e4
a32cc115-4691-4b61-b1af-7e1ff06967c5	e3258e8b-43d4-40bf-9042-e294d6b0e39a
0b0382ce-b1bf-46b5-b223-44f127cc8903	e3258e8b-43d4-40bf-9042-e294d6b0e39a
764aa17c-a204-455f-a9af-70b63b665da7	e3258e8b-43d4-40bf-9042-e294d6b0e39a
a32cc115-4691-4b61-b1af-7e1ff06967c5	cf21e178-c58f-4d26-9734-e68baa9e1b63
0b0382ce-b1bf-46b5-b223-44f127cc8903	cf21e178-c58f-4d26-9734-e68baa9e1b63
764aa17c-a204-455f-a9af-70b63b665da7	cf21e178-c58f-4d26-9734-e68baa9e1b63
a32cc115-4691-4b61-b1af-7e1ff06967c5	2d6baf07-5a39-4ee0-b5f7-4471f33aea37
a32cc115-4691-4b61-b1af-7e1ff06967c5	a948443c-0c7f-469a-9769-81f2fd551e94
a32cc115-4691-4b61-b1af-7e1ff06967c5	b963b0cd-a539-4720-b3b4-c12d35b358d8
0b0382ce-b1bf-46b5-b223-44f127cc8903	2d6baf07-5a39-4ee0-b5f7-4471f33aea37
0b0382ce-b1bf-46b5-b223-44f127cc8903	a948443c-0c7f-469a-9769-81f2fd551e94
0b0382ce-b1bf-46b5-b223-44f127cc8903	b963b0cd-a539-4720-b3b4-c12d35b358d8
764aa17c-a204-455f-a9af-70b63b665da7	2d6baf07-5a39-4ee0-b5f7-4471f33aea37
764aa17c-a204-455f-a9af-70b63b665da7	a948443c-0c7f-469a-9769-81f2fd551e94
764aa17c-a204-455f-a9af-70b63b665da7	b963b0cd-a539-4720-b3b4-c12d35b358d8
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2d6baf07-5a39-4ee0-b5f7-4471f33aea37
ad8c119e-b5cc-425e-b688-9dab3e1079ca	2d6baf07-5a39-4ee0-b5f7-4471f33aea37
39a43cd5-4723-4d9a-8784-2bd238aed353	2d6baf07-5a39-4ee0-b5f7-4471f33aea37
a32cc115-4691-4b61-b1af-7e1ff06967c5	6229a750-bc7c-47ce-b29b-4c1c6888b2a7
0b0382ce-b1bf-46b5-b223-44f127cc8903	6229a750-bc7c-47ce-b29b-4c1c6888b2a7
764aa17c-a204-455f-a9af-70b63b665da7	6229a750-bc7c-47ce-b29b-4c1c6888b2a7
a32cc115-4691-4b61-b1af-7e1ff06967c5	55ca2cb7-37b4-4398-97f7-6096f90472d1
a32cc115-4691-4b61-b1af-7e1ff06967c5	b2476b3d-7fd7-4852-b02d-32be97c6f40d
0b0382ce-b1bf-46b5-b223-44f127cc8903	55ca2cb7-37b4-4398-97f7-6096f90472d1
0b0382ce-b1bf-46b5-b223-44f127cc8903	b2476b3d-7fd7-4852-b02d-32be97c6f40d
764aa17c-a204-455f-a9af-70b63b665da7	55ca2cb7-37b4-4398-97f7-6096f90472d1
764aa17c-a204-455f-a9af-70b63b665da7	b2476b3d-7fd7-4852-b02d-32be97c6f40d
a32cc115-4691-4b61-b1af-7e1ff06967c5	22f816bb-eb61-4355-851e-438de4e86ef1
0b0382ce-b1bf-46b5-b223-44f127cc8903	22f816bb-eb61-4355-851e-438de4e86ef1
764aa17c-a204-455f-a9af-70b63b665da7	22f816bb-eb61-4355-851e-438de4e86ef1
a32cc115-4691-4b61-b1af-7e1ff06967c5	f4dff7da-61f4-4e22-92e1-aef52e512b8a
0b0382ce-b1bf-46b5-b223-44f127cc8903	f4dff7da-61f4-4e22-92e1-aef52e512b8a
764aa17c-a204-455f-a9af-70b63b665da7	f4dff7da-61f4-4e22-92e1-aef52e512b8a
ad8c119e-b5cc-425e-b688-9dab3e1079ca	f4dff7da-61f4-4e22-92e1-aef52e512b8a
a32cc115-4691-4b61-b1af-7e1ff06967c5	34598bf4-3a88-49ef-8e17-89db0b60d598
a32cc115-4691-4b61-b1af-7e1ff06967c5	8b8f6940-05e4-4480-aa95-9d8e85cfc106
0b0382ce-b1bf-46b5-b223-44f127cc8903	34598bf4-3a88-49ef-8e17-89db0b60d598
0b0382ce-b1bf-46b5-b223-44f127cc8903	8b8f6940-05e4-4480-aa95-9d8e85cfc106
764aa17c-a204-455f-a9af-70b63b665da7	34598bf4-3a88-49ef-8e17-89db0b60d598
764aa17c-a204-455f-a9af-70b63b665da7	8b8f6940-05e4-4480-aa95-9d8e85cfc106
a32cc115-4691-4b61-b1af-7e1ff06967c5	a6f64b93-d8f8-409f-9f1c-d8bc54c789a6
0b0382ce-b1bf-46b5-b223-44f127cc8903	a6f64b93-d8f8-409f-9f1c-d8bc54c789a6
764aa17c-a204-455f-a9af-70b63b665da7	a6f64b93-d8f8-409f-9f1c-d8bc54c789a6
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a6f64b93-d8f8-409f-9f1c-d8bc54c789a6
a32cc115-4691-4b61-b1af-7e1ff06967c5	c7cfd2f7-ffd0-4d62-8590-c052803a1e2a
0b0382ce-b1bf-46b5-b223-44f127cc8903	c7cfd2f7-ffd0-4d62-8590-c052803a1e2a
764aa17c-a204-455f-a9af-70b63b665da7	c7cfd2f7-ffd0-4d62-8590-c052803a1e2a
ad8c119e-b5cc-425e-b688-9dab3e1079ca	c7cfd2f7-ffd0-4d62-8590-c052803a1e2a
a32cc115-4691-4b61-b1af-7e1ff06967c5	2f28af8a-26cd-4a64-877b-cbbe4605ed56
0b0382ce-b1bf-46b5-b223-44f127cc8903	2f28af8a-26cd-4a64-877b-cbbe4605ed56
764aa17c-a204-455f-a9af-70b63b665da7	2f28af8a-26cd-4a64-877b-cbbe4605ed56
ad8c119e-b5cc-425e-b688-9dab3e1079ca	2f28af8a-26cd-4a64-877b-cbbe4605ed56
a32cc115-4691-4b61-b1af-7e1ff06967c5	aae698ec-78b5-4e53-9486-302710506080
0b0382ce-b1bf-46b5-b223-44f127cc8903	aae698ec-78b5-4e53-9486-302710506080
764aa17c-a204-455f-a9af-70b63b665da7	aae698ec-78b5-4e53-9486-302710506080
ad8c119e-b5cc-425e-b688-9dab3e1079ca	aae698ec-78b5-4e53-9486-302710506080
a32cc115-4691-4b61-b1af-7e1ff06967c5	5e3bc8be-2fd4-4464-b833-becba1575ab2
0b0382ce-b1bf-46b5-b223-44f127cc8903	5e3bc8be-2fd4-4464-b833-becba1575ab2
764aa17c-a204-455f-a9af-70b63b665da7	5e3bc8be-2fd4-4464-b833-becba1575ab2
ad8c119e-b5cc-425e-b688-9dab3e1079ca	5e3bc8be-2fd4-4464-b833-becba1575ab2
a32cc115-4691-4b61-b1af-7e1ff06967c5	124a2b3b-b6fc-4509-8d06-e0fcc300020f
0b0382ce-b1bf-46b5-b223-44f127cc8903	124a2b3b-b6fc-4509-8d06-e0fcc300020f
764aa17c-a204-455f-a9af-70b63b665da7	124a2b3b-b6fc-4509-8d06-e0fcc300020f
ad8c119e-b5cc-425e-b688-9dab3e1079ca	124a2b3b-b6fc-4509-8d06-e0fcc300020f
a32cc115-4691-4b61-b1af-7e1ff06967c5	0fd02137-3c24-459e-a15b-ee529adf2757
a32cc115-4691-4b61-b1af-7e1ff06967c5	feaba1c2-fe23-4649-afce-7c5152bb4816
a32cc115-4691-4b61-b1af-7e1ff06967c5	67e9457e-c356-4725-a887-238f222cb96a
a32cc115-4691-4b61-b1af-7e1ff06967c5	8fd00d61-629a-48ec-b5f3-ad64e790c85d
0b0382ce-b1bf-46b5-b223-44f127cc8903	0fd02137-3c24-459e-a15b-ee529adf2757
0b0382ce-b1bf-46b5-b223-44f127cc8903	feaba1c2-fe23-4649-afce-7c5152bb4816
0b0382ce-b1bf-46b5-b223-44f127cc8903	67e9457e-c356-4725-a887-238f222cb96a
0b0382ce-b1bf-46b5-b223-44f127cc8903	8fd00d61-629a-48ec-b5f3-ad64e790c85d
764aa17c-a204-455f-a9af-70b63b665da7	0fd02137-3c24-459e-a15b-ee529adf2757
764aa17c-a204-455f-a9af-70b63b665da7	feaba1c2-fe23-4649-afce-7c5152bb4816
764aa17c-a204-455f-a9af-70b63b665da7	67e9457e-c356-4725-a887-238f222cb96a
764aa17c-a204-455f-a9af-70b63b665da7	8fd00d61-629a-48ec-b5f3-ad64e790c85d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	0fd02137-3c24-459e-a15b-ee529adf2757
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	feaba1c2-fe23-4649-afce-7c5152bb4816
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	67e9457e-c356-4725-a887-238f222cb96a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	8fd00d61-629a-48ec-b5f3-ad64e790c85d
ad8c119e-b5cc-425e-b688-9dab3e1079ca	0fd02137-3c24-459e-a15b-ee529adf2757
ad8c119e-b5cc-425e-b688-9dab3e1079ca	feaba1c2-fe23-4649-afce-7c5152bb4816
ad8c119e-b5cc-425e-b688-9dab3e1079ca	67e9457e-c356-4725-a887-238f222cb96a
ad8c119e-b5cc-425e-b688-9dab3e1079ca	8fd00d61-629a-48ec-b5f3-ad64e790c85d
39a43cd5-4723-4d9a-8784-2bd238aed353	0fd02137-3c24-459e-a15b-ee529adf2757
39a43cd5-4723-4d9a-8784-2bd238aed353	feaba1c2-fe23-4649-afce-7c5152bb4816
39a43cd5-4723-4d9a-8784-2bd238aed353	67e9457e-c356-4725-a887-238f222cb96a
39a43cd5-4723-4d9a-8784-2bd238aed353	8fd00d61-629a-48ec-b5f3-ad64e790c85d
a32cc115-4691-4b61-b1af-7e1ff06967c5	10a50b9f-e6ba-4b2b-9608-4fe84a272d2b
0b0382ce-b1bf-46b5-b223-44f127cc8903	10a50b9f-e6ba-4b2b-9608-4fe84a272d2b
764aa17c-a204-455f-a9af-70b63b665da7	10a50b9f-e6ba-4b2b-9608-4fe84a272d2b
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	10a50b9f-e6ba-4b2b-9608-4fe84a272d2b
a32cc115-4691-4b61-b1af-7e1ff06967c5	4f7be5ba-bf77-4c07-b7bf-162a598c6f14
0b0382ce-b1bf-46b5-b223-44f127cc8903	4f7be5ba-bf77-4c07-b7bf-162a598c6f14
764aa17c-a204-455f-a9af-70b63b665da7	4f7be5ba-bf77-4c07-b7bf-162a598c6f14
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	4f7be5ba-bf77-4c07-b7bf-162a598c6f14
39a43cd5-4723-4d9a-8784-2bd238aed353	4f7be5ba-bf77-4c07-b7bf-162a598c6f14
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	0a4b6173-fbf2-447d-98f4-3532c089bf7b
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	86c49863-3192-4f8b-8b9e-af2e7d2c3c01
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	55ca2cb7-37b4-4398-97f7-6096f90472d1
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	590de811-400e-42fa-9228-715a10eb5107
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b2476b3d-7fd7-4852-b02d-32be97c6f40d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	6b59f038-e262-4581-a589-ec7c868b1b91
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	ceaf7042-9a64-455b-8315-e872467071bb
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	d05b98c5-a427-49e8-be8b-25b038d66f1d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	baa7054c-614d-454b-8c4c-3039de8dc789
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	f307bf4d-3e21-4324-96db-03671d3146f4
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	4a0e6362-622e-4b78-b90c-bddfd0045a6d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	8c358bff-3c3c-4063-bd87-d627fe78faec
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b4204ac1-4dde-4cac-8045-442a310592e8
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	0a8b178f-eebf-40d2-88a3-2bdc363070e7
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	06bd5a79-af32-4612-ae8f-72ee524c485b
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	4a964220-28ac-4d1e-a180-5ddd9f9341bb
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	9e2a1c4e-f54b-45e4-9870-3ef3260b319f
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	377ead51-95a2-4215-9998-23f4355bd598
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	bed20ba1-7b36-47f6-8410-d3b78f855dfb
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	7c9317e5-528d-43d9-911d-03dabbf067dc
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a517efb9-b75d-464c-99c7-dc1838450f03
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	3ac031f7-2eba-4f87-bac2-52807ab6d3dd
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b518ae3e-96f3-4a95-bb9e-e3a6bae798c9
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	688df471-43d5-44ef-8fa5-e64e1771a422
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	5d6f9e89-7dba-4870-9e00-17ee7051ee38
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	af64e13f-4a78-4fd2-a6b6-40f3b0186791
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	6e04e3a2-ded4-4384-bbba-1851260c785d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	d0f0c7c9-e238-4d1d-96e5-0609a4adef85
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	38af85e1-43e5-4896-92c6-f15cecce50c0
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	45718a27-ecf5-49d4-bf60-ac7dfea0c41d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	41ef61be-1262-4659-b2af-2fdf0cd95a3f
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	19de45f6-b61c-4d5c-99c2-171ed41b42ec
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	09f0619c-c00c-44d4-9be0-5b57d9d51493
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	dac53e04-dbfa-4c67-b489-c48a7740574a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	7eed8d65-ca0a-4706-82ff-c4928798d92b
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	5f606118-814e-4f12-a6d4-a1bff6947a9a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	4e9e5fa0-c8d9-4d1b-a78b-c1d14954f219
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	c9c15eca-92ac-44b8-b8de-d6adcade3a3d
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	752b1d9b-127a-46a6-9d1b-61fff5ea5eb8
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	baeb5037-e9bd-420a-b2a9-1c7e9d43caa6
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	99e8db00-1f05-4675-a310-a2757c13babf
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	dca667b5-61dd-4798-b54f-6fee5954389b
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	445fd87d-f867-4ae3-bcbb-57b8ad75705c
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a66beba7-8852-4375-b924-0a9691239c41
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	672df833-5aaa-48e8-822b-80a4075326f8
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2677ccfb-8342-47a9-bbab-e9b1702f4da1
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	f75c638a-113e-4eb1-8193-047886a08991
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b93b4c04-6c00-4db1-a9af-1f2bf09d55a2
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	4104d86b-6f99-46d1-a772-18704fe81bbc
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	09931e03-3d69-4093-bd45-b11145345dc9
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	38c60a8d-018b-4523-8119-d05e73036d74
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	9fce335f-fd0c-44da-8597-fdfb8f88a84a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	0f33f26a-0b8d-4017-8f75-75f5fb1d516c
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	1fd99930-93e1-4c94-a4af-0c0e48b07084
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e91ba03c-09b3-4b39-a3f9-b9130ab8fe92
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	65505ccd-691c-47e6-bcd8-044523eac6c9
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	7ec1d604-c785-4ae6-8d7d-103e0b632cc1
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	fe485c12-6103-4dbf-a9ea-f3b678e59338
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	8cca3fa9-21ff-4db6-a197-626511bf5d66
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e309138f-a2dd-402c-a22f-c9dced713662
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	1c0303f6-442e-43cb-92f7-803b649393a6
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e0e0529d-e340-43b4-b019-04047b72a223
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	fd7d7327-59d5-45d2-86dd-adf4795d1806
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a6b9c320-9c9a-49a9-b903-768754e80d02
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a10e6d2f-e2e5-4667-a602-9e06167d7e32
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e8d4223e-cd3a-46c6-8230-5fc68d2c132a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	5487a5c5-b102-450f-87d4-0bbfc5550691
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	36a34680-bb94-4ab4-9641-6de6754dfad1
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	59dce4b4-0f92-4786-a37e-5da6e6b18938
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	169fe3e1-718e-4ed2-9fbf-abe3ea0519d6
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	cb32497d-7e2c-4e2c-b846-cb635fd3425c
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e01f98bb-91e7-4096-b058-a0aef12cb3d9
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	d12d90bf-d709-4e3d-b986-3efbc29f6615
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	9f5dac93-d82b-4436-92c6-2538ffc39af9
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	05a7af3d-1c18-4762-ba12-b5e845a1bd4c
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	44aaca4f-9ce4-4374-94ca-a516a0eda7fb
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	1a5ab2a6-6f39-4a31-b552-d41f06e6a963
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	57cf9c46-3e8c-4084-a01a-16dc5346906c
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	6229a750-bc7c-47ce-b29b-4c1c6888b2a7
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b1d6dfe8-25f8-4a4c-a952-63e195a0e8da
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	483a9834-45e2-49eb-86bb-3438622657e8
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	32ee5b54-4ffb-4615-b71b-8ca245ac95e4
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	e3258e8b-43d4-40bf-9042-e294d6b0e39a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	cf21e178-c58f-4d26-9734-e68baa9e1b63
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b963b0cd-a539-4720-b3b4-c12d35b358d8
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	a948443c-0c7f-469a-9769-81f2fd551e94
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2f28af8a-26cd-4a64-877b-cbbe4605ed56
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	c7cfd2f7-ffd0-4d62-8590-c052803a1e2a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	aae698ec-78b5-4e53-9486-302710506080
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	22f816bb-eb61-4355-851e-438de4e86ef1
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	5e3bc8be-2fd4-4464-b833-becba1575ab2
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	124a2b3b-b6fc-4509-8d06-e0fcc300020f
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	8b8f6940-05e4-4480-aa95-9d8e85cfc106
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	f4dff7da-61f4-4e22-92e1-aef52e512b8a
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	34598bf4-3a88-49ef-8e17-89db0b60d598
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2f6f0b71-56b7-4793-b823-73d4663ed38b
a32cc115-4691-4b61-b1af-7e1ff06967c5	2f6f0b71-56b7-4793-b823-73d4663ed38b
0b0382ce-b1bf-46b5-b223-44f127cc8903	2f6f0b71-56b7-4793-b823-73d4663ed38b
a32cc115-4691-4b61-b1af-7e1ff06967c5	bd5cb32c-3c5f-46bf-8236-a7c66fdeb84c
a32cc115-4691-4b61-b1af-7e1ff06967c5	b9ede89d-43fd-4abe-b265-529fba045ecf
0b0382ce-b1bf-46b5-b223-44f127cc8903	bd5cb32c-3c5f-46bf-8236-a7c66fdeb84c
0b0382ce-b1bf-46b5-b223-44f127cc8903	b9ede89d-43fd-4abe-b265-529fba045ecf
764aa17c-a204-455f-a9af-70b63b665da7	bd5cb32c-3c5f-46bf-8236-a7c66fdeb84c
764aa17c-a204-455f-a9af-70b63b665da7	b9ede89d-43fd-4abe-b265-529fba045ecf
a32cc115-4691-4b61-b1af-7e1ff06967c5	4691bab6-661e-403a-961d-9e2faa6cf5ae
0b0382ce-b1bf-46b5-b223-44f127cc8903	4691bab6-661e-403a-961d-9e2faa6cf5ae
764aa17c-a204-455f-a9af-70b63b665da7	4691bab6-661e-403a-961d-9e2faa6cf5ae
b42202b8-2563-466a-b7cd-a2c1f72a8e41	de4ef431-4d73-48c6-8123-260627e43ad2
b42202b8-2563-466a-b7cd-a2c1f72a8e41	d67873b7-8a5d-4e2f-b942-1a7b50e4edda
4291e0c2-5b44-40f0-b350-92b675d682f4	27bd0758-96f9-49ab-89de-11f6b072cdbb
43ca93b4-e9f4-4b81-84c7-4b33db740329	27bd0758-96f9-49ab-89de-11f6b072cdbb
0b0382ce-b1bf-46b5-b223-44f127cc8903	b1426504-d0b3-43b5-aeac-f8be51b9eac8
764aa17c-a204-455f-a9af-70b63b665da7	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
b42202b8-2563-466a-b7cd-a2c1f72a8e41	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
4291e0c2-5b44-40f0-b350-92b675d682f4	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
60ff167e-360e-4a8d-b1eb-721f26099290	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
a32cc115-4691-4b61-b1af-7e1ff06967c5	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
ad8c119e-b5cc-425e-b688-9dab3e1079ca	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
8e95f012-f6be-4477-9053-d0c02779957a	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
43ca93b4-e9f4-4b81-84c7-4b33db740329	2d4fce07-9588-478f-bf9f-9b1ef7df24e7
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	b1426504-d0b3-43b5-aeac-f8be51b9eac8
8e95f012-f6be-4477-9053-d0c02779957a	b1426504-d0b3-43b5-aeac-f8be51b9eac8
60ff167e-360e-4a8d-b1eb-721f26099290	b1426504-d0b3-43b5-aeac-f8be51b9eac8
b42202b8-2563-466a-b7cd-a2c1f72a8e41	95fe0a3f-3a67-4fd5-9c7e-34b49f4da1c6
b42202b8-2563-466a-b7cd-a2c1f72a8e41	88a8cdc2-f987-4a47-b7fc-4c094692cfee
b42202b8-2563-466a-b7cd-a2c1f72a8e41	ceaf7042-9a64-455b-8315-e872467071bb
b42202b8-2563-466a-b7cd-a2c1f72a8e41	8c358bff-3c3c-4063-bd87-d627fe78faec
b42202b8-2563-466a-b7cd-a2c1f72a8e41	b4204ac1-4dde-4cac-8045-442a310592e8
b42202b8-2563-466a-b7cd-a2c1f72a8e41	0a8b178f-eebf-40d2-88a3-2bdc363070e7
b42202b8-2563-466a-b7cd-a2c1f72a8e41	6b59f038-e262-4581-a589-ec7c868b1b91
b42202b8-2563-466a-b7cd-a2c1f72a8e41	df12706a-42b5-4a18-b7f4-b7a9c7bd93cd
b42202b8-2563-466a-b7cd-a2c1f72a8e41	d05b98c5-a427-49e8-be8b-25b038d66f1d
b42202b8-2563-466a-b7cd-a2c1f72a8e41	4a0e6362-622e-4b78-b90c-bddfd0045a6d
b42202b8-2563-466a-b7cd-a2c1f72a8e41	06bd5a79-af32-4612-ae8f-72ee524c485b
b42202b8-2563-466a-b7cd-a2c1f72a8e41	4a964220-28ac-4d1e-a180-5ddd9f9341bb
b42202b8-2563-466a-b7cd-a2c1f72a8e41	e6358ed1-0cf2-473d-93d7-a0a2a71446ad
b42202b8-2563-466a-b7cd-a2c1f72a8e41	baa7054c-614d-454b-8c4c-3039de8dc789
b42202b8-2563-466a-b7cd-a2c1f72a8e41	9e2a1c4e-f54b-45e4-9870-3ef3260b319f
b42202b8-2563-466a-b7cd-a2c1f72a8e41	377ead51-95a2-4215-9998-23f4355bd598
b42202b8-2563-466a-b7cd-a2c1f72a8e41	bed20ba1-7b36-47f6-8410-d3b78f855dfb
b42202b8-2563-466a-b7cd-a2c1f72a8e41	7c9317e5-528d-43d9-911d-03dabbf067dc
b42202b8-2563-466a-b7cd-a2c1f72a8e41	12594e86-cbf0-4827-9c74-90c58f05e3d2
b42202b8-2563-466a-b7cd-a2c1f72a8e41	f307bf4d-3e21-4324-96db-03671d3146f4
b42202b8-2563-466a-b7cd-a2c1f72a8e41	b518ae3e-96f3-4a95-bb9e-e3a6bae798c9
b42202b8-2563-466a-b7cd-a2c1f72a8e41	3ac031f7-2eba-4f87-bac2-52807ab6d3dd
b42202b8-2563-466a-b7cd-a2c1f72a8e41	a517efb9-b75d-464c-99c7-dc1838450f03
b42202b8-2563-466a-b7cd-a2c1f72a8e41	af64e13f-4a78-4fd2-a6b6-40f3b0186791
b42202b8-2563-466a-b7cd-a2c1f72a8e41	5d6f9e89-7dba-4870-9e00-17ee7051ee38
b42202b8-2563-466a-b7cd-a2c1f72a8e41	688df471-43d5-44ef-8fa5-e64e1771a422
b42202b8-2563-466a-b7cd-a2c1f72a8e41	440111f1-9d98-4315-a6ce-8dc7ad9e8d0f
b42202b8-2563-466a-b7cd-a2c1f72a8e41	778632f1-8e19-4ed0-b853-f14b4748767e
b42202b8-2563-466a-b7cd-a2c1f72a8e41	45718a27-ecf5-49d4-bf60-ac7dfea0c41d
b42202b8-2563-466a-b7cd-a2c1f72a8e41	38af85e1-43e5-4896-92c6-f15cecce50c0
b42202b8-2563-466a-b7cd-a2c1f72a8e41	6e04e3a2-ded4-4384-bbba-1851260c785d
b42202b8-2563-466a-b7cd-a2c1f72a8e41	d0f0c7c9-e238-4d1d-96e5-0609a4adef85
b42202b8-2563-466a-b7cd-a2c1f72a8e41	19de45f6-b61c-4d5c-99c2-171ed41b42ec
b42202b8-2563-466a-b7cd-a2c1f72a8e41	99db7bf7-7765-4ee4-8010-4366100e4713
b42202b8-2563-466a-b7cd-a2c1f72a8e41	5f606118-814e-4f12-a6d4-a1bff6947a9a
b42202b8-2563-466a-b7cd-a2c1f72a8e41	dca667b5-61dd-4798-b54f-6fee5954389b
b42202b8-2563-466a-b7cd-a2c1f72a8e41	99e8db00-1f05-4675-a310-a2757c13babf
b42202b8-2563-466a-b7cd-a2c1f72a8e41	5d925764-2b0d-4b2f-8be6-44bae4783616
b42202b8-2563-466a-b7cd-a2c1f72a8e41	09f0619c-c00c-44d4-9be0-5b57d9d51493
b42202b8-2563-466a-b7cd-a2c1f72a8e41	7eed8d65-ca0a-4706-82ff-c4928798d92b
b42202b8-2563-466a-b7cd-a2c1f72a8e41	445fd87d-f867-4ae3-bcbb-57b8ad75705c
b42202b8-2563-466a-b7cd-a2c1f72a8e41	a66beba7-8852-4375-b924-0a9691239c41
b42202b8-2563-466a-b7cd-a2c1f72a8e41	469ab036-8a36-43ce-ac0a-c7f97c497711
b42202b8-2563-466a-b7cd-a2c1f72a8e41	dac53e04-dbfa-4c67-b489-c48a7740574a
b42202b8-2563-466a-b7cd-a2c1f72a8e41	4e9e5fa0-c8d9-4d1b-a78b-c1d14954f219
b42202b8-2563-466a-b7cd-a2c1f72a8e41	2677ccfb-8342-47a9-bbab-e9b1702f4da1
b42202b8-2563-466a-b7cd-a2c1f72a8e41	672df833-5aaa-48e8-822b-80a4075326f8
b42202b8-2563-466a-b7cd-a2c1f72a8e41	894bf8a2-3e3f-4a19-9dd2-afcf1c80e0a4
b42202b8-2563-466a-b7cd-a2c1f72a8e41	4104d86b-6f99-46d1-a772-18704fe81bbc
b42202b8-2563-466a-b7cd-a2c1f72a8e41	0f33f26a-0b8d-4017-8f75-75f5fb1d516c
b42202b8-2563-466a-b7cd-a2c1f72a8e41	fe485c12-6103-4dbf-a9ea-f3b678e59338
b42202b8-2563-466a-b7cd-a2c1f72a8e41	e309138f-a2dd-402c-a22f-c9dced713662
b42202b8-2563-466a-b7cd-a2c1f72a8e41	fd7d7327-59d5-45d2-86dd-adf4795d1806
b42202b8-2563-466a-b7cd-a2c1f72a8e41	8cca3fa9-21ff-4db6-a197-626511bf5d66
b42202b8-2563-466a-b7cd-a2c1f72a8e41	9fce335f-fd0c-44da-8597-fdfb8f88a84a
b42202b8-2563-466a-b7cd-a2c1f72a8e41	09931e03-3d69-4093-bd45-b11145345dc9
b42202b8-2563-466a-b7cd-a2c1f72a8e41	437e9157-c0cd-47bd-b8c1-196ba4d6826e
b42202b8-2563-466a-b7cd-a2c1f72a8e41	86c49863-3192-4f8b-8b9e-af2e7d2c3c01
b42202b8-2563-466a-b7cd-a2c1f72a8e41	a6b9c320-9c9a-49a9-b903-768754e80d02
b42202b8-2563-466a-b7cd-a2c1f72a8e41	cb32497d-7e2c-4e2c-b846-cb635fd3425c
b42202b8-2563-466a-b7cd-a2c1f72a8e41	e01f98bb-91e7-4096-b058-a0aef12cb3d9
b42202b8-2563-466a-b7cd-a2c1f72a8e41	d12d90bf-d709-4e3d-b986-3efbc29f6615
b42202b8-2563-466a-b7cd-a2c1f72a8e41	4f380978-ec8d-4f58-b4b0-fe0c6019fad3
b42202b8-2563-466a-b7cd-a2c1f72a8e41	d259fe09-f337-4620-89a0-78c28e0fe680
b42202b8-2563-466a-b7cd-a2c1f72a8e41	5487a5c5-b102-450f-87d4-0bbfc5550691
b42202b8-2563-466a-b7cd-a2c1f72a8e41	36a34680-bb94-4ab4-9641-6de6754dfad1
b42202b8-2563-466a-b7cd-a2c1f72a8e41	44aaca4f-9ce4-4374-94ca-a516a0eda7fb
b42202b8-2563-466a-b7cd-a2c1f72a8e41	1a5ab2a6-6f39-4a31-b552-d41f06e6a963
b42202b8-2563-466a-b7cd-a2c1f72a8e41	53a7dbc5-c620-4ecb-93c7-2ee461410db9
b42202b8-2563-466a-b7cd-a2c1f72a8e41	e8d4223e-cd3a-46c6-8230-5fc68d2c132a
b42202b8-2563-466a-b7cd-a2c1f72a8e41	b8bad001-b0cf-4a04-b05d-3c1ce079d1bb
b42202b8-2563-466a-b7cd-a2c1f72a8e41	ca37f3cd-ce59-4c00-b585-490f0e107c37
b42202b8-2563-466a-b7cd-a2c1f72a8e41	945a5219-0848-47e8-9ada-9f786acbbb77
b42202b8-2563-466a-b7cd-a2c1f72a8e41	720b1026-2f86-4115-be94-349cdb73e219
b42202b8-2563-466a-b7cd-a2c1f72a8e41	27bd0758-96f9-49ab-89de-11f6b072cdbb
b42202b8-2563-466a-b7cd-a2c1f72a8e41	2ace8c0c-a6ef-47b7-8d5d-e90777807d5c
b42202b8-2563-466a-b7cd-a2c1f72a8e41	b1426504-d0b3-43b5-aeac-f8be51b9eac8
b42202b8-2563-466a-b7cd-a2c1f72a8e41	2f6f0b71-56b7-4793-b823-73d4663ed38b
ad8c119e-b5cc-425e-b688-9dab3e1079ca	2f6f0b71-56b7-4793-b823-73d4663ed38b
764aa17c-a204-455f-a9af-70b63b665da7	2f6f0b71-56b7-4793-b823-73d4663ed38b
4291e0c2-5b44-40f0-b350-92b675d682f4	2f6f0b71-56b7-4793-b823-73d4663ed38b
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.roles (id, name, description, is_system_role, created_at, updated_at, created_by, department_id) FROM stdin;
a32cc115-4691-4b61-b1af-7e1ff06967c5	Owner	Full control over the organization and all modules	t	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N	\N
0b0382ce-b1bf-46b5-b223-44f127cc8903	Admin	Full administrative access to all modules	t	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N	\N
764aa17c-a204-455f-a9af-70b63b665da7	Manager	Full access to operational modules; read-only on finance, payroll, expense claims, settings, and user access	t	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N	\N
e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	Accountant	Full access to finance and payroll; approve on expense claims; read-only elsewhere	t	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N	\N
ad8c119e-b5cc-425e-b688-9dab3e1079ca	Staff	Create/read access on own operational records; no access to finance, payroll, settings, or user access	t	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N	\N
39a43cd5-4723-4d9a-8784-2bd238aed353	Viewer	Read-only access across operational modules; no access to finance, payroll, settings, or user access	t	2026-09-04 14:29:52.163517+07	2026-09-04 14:29:52.163517+07	\N	\N
279a2278-a35b-4593-a85e-32209c23e6bf	Technician	Identifies a technician for attendance/technician-report flow branching (Part 2, attendance redesign). Carries no permissions of its own -- combined with Staff (or whichever role already grants real access) for actual authorization.	t	2026-09-17 17:46:13.617805+07	2026-09-17 17:46:13.617805+07	\N	\N
8e95f012-f6be-4477-9053-d0c02779957a	HR Officer	Original role for duplicate validation test	f	2026-11-02 09:02:23.422464+07	2026-11-02 09:02:23.422464+07	\N	ed46a4ae-2ba9-40f3-b61b-6976662b3600
60ff167e-360e-4a8d-b1eb-721f26099290	HR Officer	Same role name in another department	f	2026-11-02 09:03:08.126489+07	2026-11-02 09:03:08.126489+07	\N	2a4d51d9-17fa-4d45-a00e-f204989e0066
4291e0c2-5b44-40f0-b350-92b675d682f4	Sales Approver	Department-scoped quotation approval	f	2026-11-13 14:56:58.599971+07	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	ed46a4ae-2ba9-40f3-b61b-6976662b3600
43ca93b4-e9f4-4b81-84c7-4b33db740329	Sales Approver	Department-scoped quotation approval	f	2026-11-13 14:56:58.599971+07	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	a974c3e2-7997-402a-9bf4-eb4c9fa37d8d
b42202b8-2563-466a-b7cd-a2c1f72a8e41	Sales Marketing	Basic quotation access: create and read	t	2026-11-13 14:56:58.599971+07	2026-11-21 14:45:55.158041+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	\N
\.


--
-- Data for Name: user_accounts; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.user_accounts (user_id, username, password_hash, external_subject, last_login_at, created_at, updated_at, is_active, access_scope, sessions_invalidated_at) FROM stdin;
5f3ee152-31c9-4938-8bd5-e6f201b7f0cf	Sales2026	$2a$10$TikHBaKF9UJ.bzNBKNqRXOxhNs5PMoNFA0x9wkaVfbHW83KE5AfNW	\N	2026-11-27 13:41:03.154+07	2026-11-07 10:41:59.168455+07	2026-11-27 13:43:30.853331+07	t	\N	2026-11-27 13:43:30.852+07
1becbc4e-3577-4c25-994d-65be2f6ad328	Bom V.2	$2a$10$ZDgfWtHzYcCUNJ.DfMDey.xoN2C0cxjckqBHuTneXZBqWAB35Mj3e	\N	2026-11-30 07:56:59.26+07	2026-11-07 10:41:59.168455+07	2026-11-30 07:56:59.261146+07	t	\N	2026-11-28 15:25:19.209+07
54e82bd9-8570-4713-b83e-aa98c540dc6b	Kitty	$2a$10$IMxdmTL4weroli86qIYRqu9mEMtoyrf3uGgJEvBhZXZ65meUQbZTq	\N	2026-11-27 13:43:41.441+07	2026-11-07 10:41:59.168455+07	2026-11-27 13:43:48.02463+07	t	\N	2026-11-27 13:43:48.023+07
81c34f06-18d1-45cc-9216-2a5f94e50fab	admin	$2a$10$6ka2onqX4mXzZfqXl6fxzuinX0b.f7YfFq8qpYLSDKpba3XrENMUy	admin@cirrus.local	2026-11-30 07:59:23.154+07	2026-10-31 11:44:25.813162+07	2026-11-30 07:59:23.155096+07	t	hybrid	2026-11-30 07:56:51.32+07
6326f502-6452-476e-9e20-2734df8360a0	Wanida	$2a$10$Sa.d2CcqN5jHogTplJdyGeBkANHDlxC0wuvqDNWOWOF6LfUumugum	\N	2026-11-27 11:20:34.342+07	2026-11-07 10:41:59.168455+07	2026-11-27 11:20:37.110527+07	t	\N	2026-11-27 11:20:37.109+07
80882333-58a6-492c-8b04-e26d4e8ad3be	M	$2a$10$ZDgfWtHzYcCUNJ.DfMDey.xoN2C0cxjckqBHuTneXZBqWAB35Mj3e	\N	2026-11-28 14:23:05.257+07	2026-11-07 10:41:59.168455+07	2026-11-28 15:18:21.634307+07	t	\N	2026-11-28 15:18:21.633+07
6b08aadd-86ab-42f4-84af-c8c76f382b0f	Yu	$2a$10$ZDgfWtHzYcCUNJ.DfMDey.xoN2C0cxjckqBHuTneXZBqWAB35Mj3e	\N	2026-11-27 13:22:57.806+07	2026-11-07 10:41:59.168455+07	2026-11-28 11:21:23.743004+07	t	\N	2026-11-28 11:21:23.742+07
a2dcc816-647a-4192-9f85-1573c559e408	Nii	$2a$10$ZDgfWtHzYcCUNJ.DfMDey.xoN2C0cxjckqBHuTneXZBqWAB35Mj3e	\N	\N	2026-11-07 10:41:59.168455+07	2026-11-26 15:11:10.243226+07	t	\N	\N
95bed314-8681-40aa-ac53-d37134d2567f	Touch	$2a$10$ZDgfWtHzYcCUNJ.DfMDey.xoN2C0cxjckqBHuTneXZBqWAB35Mj3e	touch@cirrus.local	2026-11-07 10:42:18.07+07	2026-11-07 10:41:59.168455+07	2026-11-26 15:11:10.243226+07	f	hybrid	\N
f4ee182d-abea-4571-8612-aa31991cf6f8	cirrusmarinestore@gmail.com	$2a$10$HdJsVidV45grl.jqit4QrOrrNrLknZg8g3HfBtH63rARZU0N8qCLi	\N	2026-11-23 16:33:18.531+07	2026-11-07 10:41:59.168455+07	2026-11-26 15:11:10.243226+07	t	\N	2026-11-23 16:33:20.869+07
b3198b83-ce41-464d-8388-196a1d37b9d5	Chanisara	$2a$10$3TyRS2E6wpo2nasEkZW1aey7OghUteItrWfkCQ.pU5XeDYnMCxqre	\N	2026-11-20 09:20:28.576+07	2026-11-07 10:41:59.168455+07	2026-11-27 13:17:46.736429+07	t	\N	2026-11-20 09:20:33.535+07
\.


--
-- Data for Name: user_department_transfers; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.user_department_transfers (id, user_id, from_department_id, to_department_id, from_department_name, to_department_name, old_roles, new_roles, transferred_by, transferred_at, note) FROM stdin;
0fbe08a8-d493-48ab-b6ae-431459136911	43f37f8f-8393-4b26-88ec-f6b219b31b03	ed46a4ae-2ba9-40f3-b61b-6976662b3600	2a4d51d9-17fa-4d45-a00e-f204989e0066	Human Resources & Administration	Administration	[{"id": "8e95f012-f6be-4477-9053-d0c02779957a", "name": "HR Officer", "description": "Original role for duplicate validation test"}]	[{"id": "60ff167e-360e-4a8d-b1eb-721f26099290", "name": "HR Officer", "description": "Same role name in another department"}]	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 09:15:32.301815+07	Internal department transfer test
857e51d0-67de-4a50-9dff-ccb16ebc5785	43f37f8f-8393-4b26-88ec-f6b219b31b03	2a4d51d9-17fa-4d45-a00e-f204989e0066	ed46a4ae-2ba9-40f3-b61b-6976662b3600	Administration	Human Resources & Administration	[{"id": "60ff167e-360e-4a8d-b1eb-721f26099290", "name": "HR Officer", "description": "Same role name in another department"}]	[{"id": "8e95f012-f6be-4477-9053-d0c02779957a", "name": "HR Officer", "description": "Original role for duplicate validation test"}]	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 10:51:56.095894+07	API department transfer test
\.


--
-- Data for Name: user_invites; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.user_invites (id, email, role_id, token, status, invited_by, accepted_user_id, expires_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: user_profiles; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.user_profiles (user_id, first_name, last_name, email, phone, avatar_path, address, city, country, created_at, updated_at) FROM stdin;
81c34f06-18d1-45cc-9216-2a5f94e50fab	Jirawat	Janjobtam	jirawatkdm@gmail.com	0000000001	\N	20/58 Moo.2 Thepkasattri Rd.	Phuket	Thailand	2026-11-07 09:59:57.966293+07	2026-11-26 15:11:10.243226+07
80882333-58a6-492c-8b04-e26d4e8ad3be	พิกุล	ปุ่มทอง	\N	\N	\N	\N	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-26 15:11:10.243226+07
6b08aadd-86ab-42f4-84af-c8c76f382b0f	ณิชชา	โต๊ะร๊ะ	\N	\N	\N	\N	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-26 15:11:10.243226+07
1becbc4e-3577-4c25-994d-65be2f6ad328	อานุวัฒน์	วันทาริทย์	\N	094-6258006	\N	23/3 ถ.ประชาสันต์	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-26 15:11:10.243226+07
a2dcc816-647a-4192-9f85-1573c559e408	นิซุสณีย์	โต๊ะร๊ะ	\N	\N	\N	\N	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-26 15:11:10.243226+07
95bed314-8681-40aa-ac53-d37134d2567f	ธีระ	ชัยธนาธร	touch@cirrus.local	087-9186056	\N	192 หมู่ที่ 7 ต.วัดประดู่	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-26 15:11:10.243226+07
5f3ee152-31c9-4938-8bd5-e6f201b7f0cf	Natnicha	Vanichviroon	\N	0648604989	\N	101/43 ถ.เฉลิมพระเกียรติ	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-26 15:11:10.243226+07
f4ee182d-abea-4571-8612-aa31991cf6f8	Jareerat	Prathna	\N	\N	\N	\N	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-26 15:11:10.243226+07
4ea0a1d3-6239-4317-9b4b-652ba372df7b	\N	\N	test.hr.validation@cirrus.local	\N	\N	\N	\N	\N	2026-11-26 15:11:10.243226+07	2026-11-26 15:11:10.243226+07
43f37f8f-8393-4b26-88ec-f6b219b31b03	\N	\N	test.transfer.history@cirrus.local	\N	\N	\N	\N	\N	2026-11-26 15:11:10.243226+07	2026-11-26 15:11:10.243226+07
54e82bd9-8570-4713-b83e-aa98c540dc6b	Phakjira	Makham	\N	0645698281	\N	104 ม.1 ต.น้ำตก	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-27 11:16:07.941277+07
6326f502-6452-476e-9e20-2734df8360a0	Wanida	Boonprasert	\N	\N	\N	\N	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-27 11:19:47.841784+07
b3198b83-ce41-464d-8388-196a1d37b9d5	Chanisara	Matman	\N	062-1049083	\N	119/32 หมู่ที่ 2	\N	\N	2026-11-07 10:20:38.623289+07	2026-11-27 13:18:06.668113+07
\.


--
-- Data for Name: user_roles; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.user_roles (user_id, role_id, assigned_at, assigned_by) FROM stdin;
81c34f06-18d1-45cc-9216-2a5f94e50fab	0b0382ce-b1bf-46b5-b223-44f127cc8903	2026-10-06 12:21:48.488554+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
4ea0a1d3-6239-4317-9b4b-652ba372df7b	60ff167e-360e-4a8d-b1eb-721f26099290	2026-11-02 09:10:16.414151+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
43f37f8f-8393-4b26-88ec-f6b219b31b03	8e95f012-f6be-4477-9053-d0c02779957a	2026-11-02 10:51:56.095894+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
f4ee182d-abea-4571-8612-aa31991cf6f8	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
b3198b83-ce41-464d-8388-196a1d37b9d5	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
80882333-58a6-492c-8b04-e26d4e8ad3be	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
6b08aadd-86ab-42f4-84af-c8c76f382b0f	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
1becbc4e-3577-4c25-994d-65be2f6ad328	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
a2dcc816-647a-4192-9f85-1573c559e408	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
54e82bd9-8570-4713-b83e-aa98c540dc6b	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
6326f502-6452-476e-9e20-2734df8360a0	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
95bed314-8681-40aa-ac53-d37134d2567f	ad8c119e-b5cc-425e-b688-9dab3e1079ca	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
80882333-58a6-492c-8b04-e26d4e8ad3be	279a2278-a35b-4593-a85e-32209c23e6bf	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
6b08aadd-86ab-42f4-84af-c8c76f382b0f	279a2278-a35b-4593-a85e-32209c23e6bf	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
1becbc4e-3577-4c25-994d-65be2f6ad328	279a2278-a35b-4593-a85e-32209c23e6bf	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
a2dcc816-647a-4192-9f85-1573c559e408	279a2278-a35b-4593-a85e-32209c23e6bf	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
95bed314-8681-40aa-ac53-d37134d2567f	279a2278-a35b-4593-a85e-32209c23e6bf	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
6326f502-6452-476e-9e20-2734df8360a0	e2a8caa3-1001-4caf-b38c-a9cae9e8ad2a	2026-11-11 08:15:05.409802+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
f4ee182d-abea-4571-8612-aa31991cf6f8	b42202b8-2563-466a-b7cd-a2c1f72a8e41	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
b3198b83-ce41-464d-8388-196a1d37b9d5	b42202b8-2563-466a-b7cd-a2c1f72a8e41	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
5f3ee152-31c9-4938-8bd5-e6f201b7f0cf	b42202b8-2563-466a-b7cd-a2c1f72a8e41	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
54e82bd9-8570-4713-b83e-aa98c540dc6b	b42202b8-2563-466a-b7cd-a2c1f72a8e41	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
b3198b83-ce41-464d-8388-196a1d37b9d5	4291e0c2-5b44-40f0-b350-92b675d682f4	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
6326f502-6452-476e-9e20-2734df8360a0	43ca93b4-e9f4-4b81-84c7-4b33db740329	2026-11-13 14:56:58.599971+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: core; Owner: postgres
--

COPY core.users (id, name, profile, created_at, updated_at, department_id) FROM stdin;
81c34f06-18d1-45cc-9216-2a5f94e50fab	Owen	\N	2026-10-06 12:21:48.488554+07	2026-11-26 09:14:32.174189+07	2a4d51d9-17fa-4d45-a00e-f204989e0066
80882333-58a6-492c-8b04-e26d4e8ad3be	M	\N	2026-11-07 10:20:38.623289+07	2026-11-11 08:15:05.409802+07	bb6d97f3-26a8-47f2-87b5-266049db4782
6b08aadd-86ab-42f4-84af-c8c76f382b0f	Yu	\N	2026-11-07 10:20:38.623289+07	2026-11-11 08:15:05.409802+07	bb6d97f3-26a8-47f2-87b5-266049db4782
1becbc4e-3577-4c25-994d-65be2f6ad328	Bom V.2	\N	2026-11-07 10:20:38.623289+07	2026-11-11 08:15:05.409802+07	bb6d97f3-26a8-47f2-87b5-266049db4782
a2dcc816-647a-4192-9f85-1573c559e408	Nii	\N	2026-11-07 10:20:38.623289+07	2026-11-11 08:15:05.409802+07	bb6d97f3-26a8-47f2-87b5-266049db4782
54e82bd9-8570-4713-b83e-aa98c540dc6b	Meow	\N	2026-11-07 10:20:38.623289+07	2026-11-11 08:15:05.409802+07	d07f13f1-0965-43df-a9c0-1b2541988b63
6326f502-6452-476e-9e20-2734df8360a0	Nuch	\N	2026-11-07 10:20:38.623289+07	2026-11-11 08:15:05.409802+07	a974c3e2-7997-402a-9bf4-eb4c9fa37d8d
95bed314-8681-40aa-ac53-d37134d2567f	Touch	\N	2026-11-07 10:20:38.623289+07	2026-11-11 08:15:05.409802+07	bb6d97f3-26a8-47f2-87b5-266049db4782
4ea0a1d3-6239-4317-9b4b-652ba372df7b	TEST - HR User	\N	2026-11-02 09:05:20.366197+07	2026-11-07 09:41:10.229513+07	2a4d51d9-17fa-4d45-a00e-f204989e0066
5f3ee152-31c9-4938-8bd5-e6f201b7f0cf	Boom	\N	2026-11-07 10:20:38.623289+07	2026-11-23 16:25:51.80977+07	cccc6554-7081-4a45-aa35-311509581327
b3198b83-ce41-464d-8388-196a1d37b9d5	Fah	\N	2026-11-07 10:20:38.623289+07	2026-11-20 09:20:33.536359+07	ed46a4ae-2ba9-40f3-b61b-6976662b3600
f4ee182d-abea-4571-8612-aa31991cf6f8	Salma	\N	2026-11-07 10:20:38.623289+07	2026-11-23 16:33:20.870055+07	98b83f3f-8b0d-4b72-b1d0-5a2ba488dd04
43f37f8f-8393-4b26-88ec-f6b219b31b03	TEST - Transfer History	\N	2026-11-02 09:14:46.534864+07	2026-11-07 09:41:10.229513+07	ed46a4ae-2ba9-40f3-b61b-6976662b3600
\.


--
-- Data for Name: clients; Type: TABLE DATA; Schema: crm; Owner: postgres
--

COPY crm.clients (id, name, company_name, email, phone, address, city, country, website, industry, status, pipeline_stage, tags, assigned_to, deal_value, last_contact_date, next_follow_up_date, source, notes, created_at, updated_at, created_by) FROM stdin;
9e9a38d7-301f-43c8-b63d-4a9991f7d982	Kyle Marshall blamey	-	Svcygnuscygnus@gmail.com	+66 81 076 7278	Ao Po Grand Marina 113/1 Moo 6, Tambon Pa Klok, Amphur Thalang, Phuket 83110, Thailand. Telephone: +66 76 336 200 GPS: 8.06906° 	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-11-27 14:19:24.366735+07	2026-11-27 14:19:37.360337+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
d20089f9-01e3-4ee7-ad41-a06fe266aa59	Ian Hewett	\N	\N	+66 83 388 9090	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-10-13 08:47:23.592091+07	2026-11-23 17:29:18.419249+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
15f93e5e-e841-479d-b388-27e1427cebb3	Jamie	\N	\N	\N	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-10-26 14:19:32.181293+07	2026-11-23 17:29:24.293465+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
40501b33-438a-4c9d-8356-4bcbdc3746e8	K.Yuree	\N	\N	\N	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-11-03 14:29:44.931158+07	2026-11-23 17:29:28.943267+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
e36e1e2b-8576-41b1-b217-2e74ca53187f	Mr.Bob	\N	\N	\N	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-10-08 11:45:07.679056+07	2026-11-23 17:29:32.831719+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
f9379c14-9435-4f6e-945c-05c5b6ae61c3	Mr.Don	\N	\N	\N	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-11-02 11:30:56.784136+07	2026-11-23 17:29:38.796911+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
d2bd8492-25ff-490b-ba1d-9494e1e92c0f	Pun	\N	\N	\N	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-10-08 12:53:09.652443+07	2026-11-23 17:29:45.839908+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
f918a721-23e9-4786-bb74-f69ec97e4875	Steven Private	\N	\N	+66 80 524 9091	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-10-07 16:58:54.566468+07	2026-11-23 17:29:49.020852+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
8844c25a-c40e-4b16-a462-e581cd0e0796	Teddy Bear (FP41)	\N	\N	\N	\N	\N	\N	\N	\N	active	new	{}	\N	\N	\N	\N	\N	\N	2026-10-05 13:24:17.79853+07	2026-11-23 17:29:55.158321+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
\.


--
-- Data for Name: contacts; Type: TABLE DATA; Schema: crm; Owner: postgres
--

COPY crm.contacts (id, client_id, name, title, email, phone, is_primary, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: interactions; Type: TABLE DATA; Schema: crm; Owner: postgres
--

COPY crm.interactions (id, client_id, contact_id, type, occurred_on, summary, outcome, next_action, next_action_date, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: doc_templates; Type: TABLE DATA; Schema: documents; Owner: postgres
--

COPY documents.doc_templates (id, name, category, description, content, variables, usage_count, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: generated_docs; Type: TABLE DATA; Schema: documents; Owner: postgres
--

COPY documents.generated_docs (id, template_id, title, content, variable_values, generated_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: shared_documents; Type: TABLE DATA; Schema: documents; Owner: postgres
--

COPY documents.shared_documents (id, title, editor_doc_id, entity_type, entity_id, entity_title, last_edited_by, last_edited_at, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: vehicle_logs; Type: TABLE DATA; Schema: fleet; Owner: postgres
--

COPY fleet.vehicle_logs (id, vehicle_id, type, date, odometer, description, cost, litres, price_per_litre, fuel_station, destination, distance_km, driver_id, purpose, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: vehicles; Type: TABLE DATA; Schema: fleet; Owner: postgres
--

COPY fleet.vehicles (id, registration_number, make, model, year, color, vin, fuel_type, status, assigned_driver_id, odometer, purchase_date, purchase_cost, insurance_expiry, road_tax_expiry, inspection_expiry, next_service_due, next_service_odometer, notes, image_url, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: attendance_photo_uploads; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.attendance_photo_uploads (id, user_id, upload_request_id, storage_key, content_sha256, mime_type, status, owner_token, lease_generation, lease_expires_at, reserved_at, completed_at) FROM stdin;
dbd0523b-791a-499d-acaf-f43bd76367d5	81c34f06-18d1-45cc-9216-2a5f94e50fab	7762900f-2815-4c1d-9ed4-7fc21f581b83	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-06/7762900f-2815-4c1d-9ed4-7fc21f581b83.jpg	1a09cdad2d247cf892b5ae7d0cc1f21b46597376271173c994e13a385c9040de	image/jpeg	completed	f1785f04-ba68-4589-941f-db9bdde96bb2	1	2026-11-06 20:47:58.504575+07	2026-11-06 20:46:58.500346+07	2026-11-06 20:46:58.520824+07
602a596d-b49b-43a0-8bf5-3110abe21c4d	81c34f06-18d1-45cc-9216-2a5f94e50fab	a241b33e-2cbf-4fc3-9ca6-8b0c23778ced	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-07/a241b33e-2cbf-4fc3-9ca6-8b0c23778ced.jpg	13c095640a25e5d10544cf2600c0d4612c34b1add7f7f41cc21e2255738eca8d	image/jpeg	completed	697c7f4b-86c0-40b8-b061-ab377040c628	1	2026-11-07 07:52:42.365149+07	2026-11-07 07:51:42.351627+07	2026-11-07 07:51:42.3808+07
0e908986-8562-474f-bc53-0dfeb641665d	81c34f06-18d1-45cc-9216-2a5f94e50fab	f7d8bdb1-8813-470d-9417-8df82e56cd86	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-07/f7d8bdb1-8813-470d-9417-8df82e56cd86.jpg	ce26b464161c8aefcd23b33e690a4a7130bc9b0349c491696022e3fe7cc45086	image/jpeg	completed	7e9324c6-ddd2-41e7-bebc-254b771b8764	1	2026-11-07 08:01:21.196345+07	2026-11-07 08:00:21.195694+07	2026-11-07 08:00:21.204903+07
b5811ea0-e92e-4422-8a9b-16825cd74a92	81c34f06-18d1-45cc-9216-2a5f94e50fab	3e9985f8-6f75-4fbf-a168-564581c15f0c	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-07/3e9985f8-6f75-4fbf-a168-564581c15f0c.jpg	75f931d718df835bf6d9f425e8c68f37c0f3f25385cb91a9acea7dc649952277	image/jpeg	completed	5d14d7ea-0285-4956-af31-6b3e0697d395	1	2026-11-07 12:54:15.760526+07	2026-11-07 12:53:15.759609+07	2026-11-07 12:53:15.771961+07
38c3406e-db11-4429-a8c2-1b11cf7bbead	81c34f06-18d1-45cc-9216-2a5f94e50fab	0d9a50a8-fa2d-4de7-ba08-a8f0db054f07	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-07/0d9a50a8-fa2d-4de7-ba08-a8f0db054f07.jpg	89377b6aa24fd6e2cb7d0d92736239c228b439cdeeac8a032dc541dd466f6219	image/jpeg	completed	222445ac-ea5b-42bc-8cd9-5156f3387794	1	2026-11-07 17:23:01.67637+07	2026-11-07 17:22:01.675318+07	2026-11-07 17:22:01.688023+07
ecfdbcee-58df-43c4-a096-ffa26a699eda	81c34f06-18d1-45cc-9216-2a5f94e50fab	baa6e4dd-c96a-4cff-a36f-34e8dfe878f2	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-09/baa6e4dd-c96a-4cff-a36f-34e8dfe878f2.jpg	0d8eac88599011f1e17b6d0e790d73d6e694562d3f1046206ca4776bac732013	image/jpeg	completed	67e43da2-5319-4ff4-a42e-c29271462652	1	2026-11-09 07:24:28.148449+07	2026-11-09 07:23:28.142957+07	2026-11-09 07:23:28.158929+07
b6a40ae5-0be8-4e6b-ba45-8569751e78da	81c34f06-18d1-45cc-9216-2a5f94e50fab	286e2b6a-dd76-40a7-ab96-adb2d62783cb	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-09/286e2b6a-dd76-40a7-ab96-adb2d62783cb.jpg	813ce64d892a039c5738ed445beb9be86d00f198c6e87a88b9e784f4a846f598	image/jpeg	completed	15002ecc-7700-402d-b111-ada241ada8b5	1	2026-11-09 08:56:26.983174+07	2026-11-09 08:55:26.978955+07	2026-11-09 08:55:26.996308+07
6f24efb6-4d1c-4d24-8de0-e69dbd13ebfa	81c34f06-18d1-45cc-9216-2a5f94e50fab	d8a490fb-b829-4de4-9416-f879bd5e8e21	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-09/d8a490fb-b829-4de4-9416-f879bd5e8e21.jpg	234c864277439400318da070033f1ac9ec794c4d481390a3ff0462f2f53941ef	image/jpeg	completed	f553c075-625a-4c66-a89b-d2778be23e82	1	2026-11-09 17:40:35.10597+07	2026-11-09 17:39:35.104843+07	2026-11-09 17:39:35.117922+07
f456c529-50de-46b0-8247-24788269725a	81c34f06-18d1-45cc-9216-2a5f94e50fab	ee521b8c-db3f-4531-997a-c70b30af1d2a	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-10/ee521b8c-db3f-4531-997a-c70b30af1d2a.jpg	003bf952745bc7470cc7caa8e15a8216c5ce58cef15a649c6b574f7c1069990e	image/jpeg	completed	7849b855-2c30-42f2-8f14-a280c4089557	1	2026-11-10 07:47:52.221378+07	2026-11-10 07:46:52.210956+07	2026-11-10 07:46:52.231162+07
15b7b203-c9bb-4358-8ede-4eacc5fbccc8	81c34f06-18d1-45cc-9216-2a5f94e50fab	d751ffaf-831e-481a-bf90-6d475e93d5e7	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-10/d751ffaf-831e-481a-bf90-6d475e93d5e7.jpg	5769f9ae173ca2c72c741fdb5fbfe54fdf1bb51f73175ef45dd1b266ce2e16ed	image/jpeg	completed	eda03de6-6795-4a9e-a260-4824cc82e224	1	2026-11-10 17:13:50.650931+07	2026-11-10 17:12:50.648743+07	2026-11-10 17:12:50.663772+07
9ca45264-6e5f-469d-b044-72bb3843849f	81c34f06-18d1-45cc-9216-2a5f94e50fab	865373db-6e05-4f6c-896d-c0318c77a3e4	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-13/865373db-6e05-4f6c-896d-c0318c77a3e4.jpg	90e96412be475ba45528031a0a5353111930cc63a7dd69ce2ab151b2c80b5ef4	image/jpeg	completed	9942fd61-11c0-48a5-92aa-2f76996e085b	1	2026-11-13 18:01:03.943905+07	2026-11-13 18:00:03.941137+07	2026-11-13 18:00:03.965399+07
6d925952-4a41-482e-a330-e60ae8d666c3	81c34f06-18d1-45cc-9216-2a5f94e50fab	40160cab-0ddc-4f08-8ea9-c2c439ea15a7	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-16/40160cab-0ddc-4f08-8ea9-c2c439ea15a7.jpg	9dd264b3fa6c16a210e94225c3bfc515f3b3194ceb34f88f1d9f2e913e3ef343	image/jpeg	completed	1e38a046-6978-4b1d-a985-6f4f1b425480	1	2026-11-16 12:06:53.864116+07	2026-11-16 12:05:53.86082+07	2026-11-16 12:05:53.881017+07
2dcd96db-1586-48ee-b086-0bdba74c2057	1becbc4e-3577-4c25-994d-65be2f6ad328	67d9c444-08ab-4163-a675-b761854aa54a	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/67d9c444-08ab-4163-a675-b761854aa54a.jpg	c716087304ca09d1d3c700685ea9a5f0ee277cbce06d98ab79d56d2b827bc042	image/jpeg	completed	c6d69d7b-4d1d-4215-a0ea-b7e50a7bd19b	1	2026-11-26 11:11:03.103708+07	2026-11-26 11:10:03.100483+07	2026-11-26 11:10:03.118312+07
ed0c518e-529e-4a89-b9a3-d88d97ef1619	1becbc4e-3577-4c25-994d-65be2f6ad328	23d3cabf-0a5c-4ebf-a00e-e27b561965f6	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/23d3cabf-0a5c-4ebf-a00e-e27b561965f6.jpg	c80672b95b34848ad39cb48ba8cc6970d471f0d9b6ff86dc3930c23bf4861a43	image/jpeg	completed	6c1658b1-0672-4439-b229-d6632393b0bb	1	2026-11-26 11:16:20.722801+07	2026-11-26 11:15:20.722321+07	2026-11-26 11:15:20.730033+07
efdb337c-504b-4898-b57c-503a6d99e6cd	1becbc4e-3577-4c25-994d-65be2f6ad328	244e0b9a-e220-43f2-a109-ca5baec44f9b	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/244e0b9a-e220-43f2-a109-ca5baec44f9b.jpg	58aad311ce6f85df62e8f6c20314dcc7fdf458b1f68f95aec9684fc9baa80f38	image/jpeg	completed	91c754ed-3bc8-4723-a71d-44cbf4cf645d	1	2026-11-26 11:21:56.351922+07	2026-11-26 11:20:56.351502+07	2026-11-26 11:20:56.361058+07
cd3fe23f-cf02-40b0-9481-9997304e9630	1becbc4e-3577-4c25-994d-65be2f6ad328	a2668d53-5c32-4823-bf30-726710a73df5	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/a2668d53-5c32-4823-bf30-726710a73df5.jpg	df9a8592b5b579927fb8559cb0a06c169416663c11ee698153f66581262f7b17	image/jpeg	completed	d8933ede-e8d4-4113-94d9-78e21e7bd6a2	1	2026-11-26 11:27:34.496193+07	2026-11-26 11:26:34.49566+07	2026-11-26 11:26:34.503358+07
6d922059-6b8e-4e73-8834-2dd66713a79a	1becbc4e-3577-4c25-994d-65be2f6ad328	41d76196-cf80-415a-a957-d70bc2e4b125	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/41d76196-cf80-415a-a957-d70bc2e4b125.jpg	7a8e9b7bc28e5a1bb1be8dc235352bbfcb474861d6397215d3f9290db4574ece	image/jpeg	completed	8f1f0152-4cb4-4ae6-8127-a2ec8b7c1ea2	1	2026-11-26 14:05:47.615382+07	2026-11-26 14:04:47.610505+07	2026-11-26 14:04:47.62639+07
d4339fcd-bcf4-4fd1-a528-1c446a1d53b6	1becbc4e-3577-4c25-994d-65be2f6ad328	2fcc7da3-5e41-4d68-b03a-0eae50ce1dfa	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/2fcc7da3-5e41-4d68-b03a-0eae50ce1dfa.jpg	f6fe9c4a8b6375c19eb333ebcf8b8d00e6832da11c4279da35baab90f8688aca	image/jpeg	completed	5e1c9509-752c-4d74-a6b6-141dfda4cf70	1	2026-11-26 14:31:32.311694+07	2026-11-26 14:30:32.310932+07	2026-11-26 14:30:32.321039+07
bfbb83e3-23b6-41a2-8dab-fd43114bf5f7	1becbc4e-3577-4c25-994d-65be2f6ad328	07cc7dd9-2e32-4484-9cef-ad290723a6be	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/07cc7dd9-2e32-4484-9cef-ad290723a6be.jpg	62991cec91a36096dd50eb0066abe9c18647c6ac1fb3290581837d4519af32e4	image/jpeg	completed	19bfac12-e128-4df9-b9e7-92e71bf3757a	1	2026-11-26 15:43:58.37816+07	2026-11-26 15:42:58.377469+07	2026-11-26 15:42:58.389221+07
ce89f23e-55d7-4131-8275-da34e04159e3	1becbc4e-3577-4c25-994d-65be2f6ad328	6afa219a-5328-462f-9805-ed3ec38de91b	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/6afa219a-5328-462f-9805-ed3ec38de91b.jpg	8048fc7dd8b58dc5a71cc9bb9a43c2a63c6f107720f4b4902ae593012729d0ae	image/jpeg	completed	216b7903-fa33-43cd-bee9-46d9ad916270	1	2026-11-27 07:43:31.942537+07	2026-11-27 07:42:31.933026+07	2026-11-27 07:42:31.954825+07
b1388de4-fedd-44fb-ac1e-33c33b2f73c7	1becbc4e-3577-4c25-994d-65be2f6ad328	b94456d5-b988-4d63-bd7b-81f6962df556	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/b94456d5-b988-4d63-bd7b-81f6962df556.jpg	121042ca853ac749d43344008e04c648580548fcacc153a10d6a207e8303201c	image/jpeg	completed	53196bdb-c9db-4dda-ad5d-5e48c6b8c225	1	2026-11-27 09:11:00.440887+07	2026-11-27 09:10:00.435526+07	2026-11-27 09:10:00.452261+07
e4deebd7-9663-4579-b872-4a1e612702e2	6326f502-6452-476e-9e20-2734df8360a0	d3bc67b1-f3ae-4f7f-b82e-aeef2c2c94d2	attendance/6326f502-6452-476e-9e20-2734df8360a0/2026-11-27/d3bc67b1-f3ae-4f7f-b82e-aeef2c2c94d2.jpg	4c5ee4df59a4e0c50dd4c6e02fc9e82e52e6fb0617993f7d7cef67fbe8c3e92a	image/jpeg	completed	9e06a0ba-8a2f-484f-b7ce-06763c341dee	1	2026-11-27 09:23:46.607021+07	2026-11-27 09:22:46.606166+07	2026-11-27 09:22:46.615999+07
49e1a850-855f-4cc1-be8a-22695edcd81f	1becbc4e-3577-4c25-994d-65be2f6ad328	f4d33ec8-70aa-4649-806e-83a423a59bcd	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/f4d33ec8-70aa-4649-806e-83a423a59bcd.jpg	1bb74884f43416629bb523ac3c40fd2330adc4132ace96f1cb2bc5b11db239e0	image/jpeg	completed	9ab309fb-8d7d-4677-adc4-35ab857fb1f1	1	2026-11-27 10:07:38.111158+07	2026-11-27 10:06:38.110707+07	2026-11-27 10:06:38.119495+07
8ff8d006-0344-44ab-8f90-2021dbf08882	1becbc4e-3577-4c25-994d-65be2f6ad328	bc98071e-a185-4576-bd8b-a57cbee0eb50	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/bc98071e-a185-4576-bd8b-a57cbee0eb50.jpg	e7c134bed1cd5e1048eeeab57ece939d779509e8a5a2ef42cb08dfaa3420689c	image/jpeg	completed	9e25439e-8827-451b-8bdd-e372f1e183e7	1	2026-11-27 10:16:47.311759+07	2026-11-27 10:15:47.305441+07	2026-11-27 10:15:47.323688+07
d8a9b611-c452-4fe5-8a3a-7d195ddd3ec1	1becbc4e-3577-4c25-994d-65be2f6ad328	cba6b3ba-6e33-4c48-86af-e44731eb8f76	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/cba6b3ba-6e33-4c48-86af-e44731eb8f76.jpg	be99ec62a6640f09945dc1f214bc10e8be56ead910f4c44a3f8c0153a35af9e1	image/jpeg	completed	2f5ac4c8-79c0-40a8-813b-8da9f8e2c304	1	2026-11-27 10:20:22.865249+07	2026-11-27 10:19:22.864793+07	2026-11-27 10:19:22.873861+07
8012cf71-4e8b-41dd-bd4c-07727387e255	1becbc4e-3577-4c25-994d-65be2f6ad328	cea31501-8060-46c4-8d74-749f8478730d	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/cea31501-8060-46c4-8d74-749f8478730d.jpg	4b6351aca5897250904d3cf9ed410ff287597c7f59973d37fa3b0cb27a8872e4	image/jpeg	completed	7c2bd629-5f06-456a-9d27-2337d011042a	1	2026-11-27 10:52:17.869969+07	2026-11-27 10:51:17.868442+07	2026-11-27 10:51:17.881934+07
ad3a87c5-97f2-4b4e-9de0-70090adb6764	1becbc4e-3577-4c25-994d-65be2f6ad328	cb904b2b-aa4f-4d84-a30e-ec8653b6448c	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/cb904b2b-aa4f-4d84-a30e-ec8653b6448c.jpg	3ab85f3d1ccfd5a8bafb4284bc11ab1de41f9f703b11f933cd9f3cb05f98473a	image/jpeg	completed	fa1019bf-e384-4c5f-b620-910ef07232f9	1	2026-11-27 10:52:34.504331+07	2026-11-27 10:51:34.503904+07	2026-11-27 10:51:34.511736+07
93815e79-f754-44d1-9031-47c1a8f9382e	1becbc4e-3577-4c25-994d-65be2f6ad328	a0eae9b5-8e00-4fa1-a0fd-fceb71ceb87c	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/a0eae9b5-8e00-4fa1-a0fd-fceb71ceb87c.jpg	dec1f1cd7ce46cfb27b8f61acfee5ff8d58798fa04be622505f7e802ced56265	image/jpeg	completed	0047eab0-0fb0-4df2-bff2-5721e3a0f899	1	2026-11-27 10:54:09.534203+07	2026-11-27 10:53:09.533787+07	2026-11-27 10:53:09.544361+07
9819d62f-f060-443f-ba1d-2333deababea	1becbc4e-3577-4c25-994d-65be2f6ad328	d903f7dd-0f06-4012-9d60-3b0bd6091b8e	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/d903f7dd-0f06-4012-9d60-3b0bd6091b8e.jpg	1fbceec5af794d985675a18f0012140a0c510188dd65247d386f523a49f8bbbf	image/jpeg	completed	39783644-3003-452f-91c1-04e8a083c906	1	2026-11-27 11:02:39.188141+07	2026-11-27 11:01:39.187676+07	2026-11-27 11:01:39.196941+07
843db4b9-6aad-46c5-a83f-7075e576d850	80882333-58a6-492c-8b04-e26d4e8ad3be	805bacda-2b16-4d1f-8de6-9efd9a59924f	attendance/80882333-58a6-492c-8b04-e26d4e8ad3be/2026-11-27/805bacda-2b16-4d1f-8de6-9efd9a59924f.jpg	a21e287e3893a4d1800f573a7a3baf6961f85864d2e9cfac6875ed42c5c5801c	image/jpeg	completed	fa7aff21-d0c3-4837-ad91-2ac3956e4fa7	1	2026-11-27 13:14:15.775815+07	2026-11-27 13:13:15.77145+07	2026-11-27 13:13:15.787553+07
2bf823e7-5614-435d-b69a-6ede19d10a54	1becbc4e-3577-4c25-994d-65be2f6ad328	af8779af-8b08-4170-8f4a-3439d3c9c96d	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/af8779af-8b08-4170-8f4a-3439d3c9c96d.jpg	e1884affdf66e9cb903a4f1574a9affdded2d35a578bbb63e7e1dc54c4769cdd	image/jpeg	completed	71e72a30-6de7-4c95-8e73-9ef46acfe8d3	1	2026-11-27 16:09:52.353524+07	2026-11-27 16:08:52.35151+07	2026-11-27 16:08:52.364226+07
c71062a7-92a2-4354-ae06-5d33487aa666	1becbc4e-3577-4c25-994d-65be2f6ad328	8cc13a28-1f26-4202-ac6d-44cb4f1c4edd	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/8cc13a28-1f26-4202-ac6d-44cb4f1c4edd.jpg	4ce725e6ab21586664a16f6d82b581f58b0c85ee9f6950f06635f0376d78bbac	image/jpeg	completed	4280f765-9f58-4ef3-9108-f9a1b9346371	1	2026-11-27 16:10:05.927365+07	2026-11-27 16:09:05.926965+07	2026-11-27 16:09:05.941206+07
c340e602-5904-4cd3-8b4d-afb1fe173e3f	1becbc4e-3577-4c25-994d-65be2f6ad328	a4bd8d5d-aada-4399-9af6-c47a22a38c29	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/a4bd8d5d-aada-4399-9af6-c47a22a38c29.jpg	9bcf6009edaa46bd0c5700c2b3b197d45f37f157c5d0ab05d64c7ef399deb403	image/jpeg	completed	60f7a172-9bbe-41c2-869c-3d74f9b24825	1	2026-11-27 16:28:21.375476+07	2026-11-27 16:27:21.374948+07	2026-11-27 16:27:21.389381+07
736af4d9-2d50-4be8-892d-0cd608d37b26	1becbc4e-3577-4c25-994d-65be2f6ad328	5fdf11d2-ecca-4b8c-9621-b29b8d51078b	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/5fdf11d2-ecca-4b8c-9621-b29b8d51078b.jpg	ce6bfb433446dc7b293bb3a4fbc8340256172c89960c30e543d0e343f2a48a79	image/jpeg	completed	efee9e92-241f-4b38-ba8d-af129d6c0a7c	1	2026-11-27 16:28:35.034266+07	2026-11-27 16:27:35.033871+07	2026-11-27 16:27:35.043138+07
097df9ce-849c-453f-a574-31045eb30e96	80882333-58a6-492c-8b04-e26d4e8ad3be	3242fbfd-095a-4b5a-bff7-e9661d9221c5	attendance/80882333-58a6-492c-8b04-e26d4e8ad3be/2026-11-28/3242fbfd-095a-4b5a-bff7-e9661d9221c5.jpg	a2269f2806853176157c353fe4f48466f12395595fbed139ac75210d9f0be966	image/jpeg	completed	4440389a-7d44-419f-93c4-17229081201a	1	2026-11-28 08:50:54.003303+07	2026-11-28 08:49:53.996067+07	2026-11-28 08:49:54.013942+07
7c04f9a6-e3d8-4e29-aec4-7e7c86f0cd94	80882333-58a6-492c-8b04-e26d4e8ad3be	be15ced6-bb11-4466-9cb5-75157e28af32	attendance/80882333-58a6-492c-8b04-e26d4e8ad3be/2026-11-28/be15ced6-bb11-4466-9cb5-75157e28af32.jpg	6c5172f236b6caa5fa50e239f75e3977ac9ea33fb82be7080b165fc7c7858c96	image/jpeg	completed	de06e75e-0a76-421e-ac14-99eeca4319fb	1	2026-11-28 08:51:30.688552+07	2026-11-28 08:50:30.688045+07	2026-11-28 08:50:30.697233+07
\.


--
-- Data for Name: attendance_records; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.attendance_records (id, employee_id, date, status, check_in_at, check_out_at, overtime_hours, leave_type, notes, created_at, updated_at, created_by) FROM stdin;
66207d1b-3b6e-43e8-ad73-0e471053a419	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-28	present	2026-10-28 15:22:57.112+07	\N	0.00	\N	\N	2026-10-28 15:22:57.13918+07	2026-10-28 15:22:57.17902+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
\.


--
-- Data for Name: attendance_windows; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.attendance_windows (id, code, kind, from_time, until_time, reference_time, grace_minutes, sort_order, created_at, updated_at) FROM stdin;
0a43ddb0-6ccf-4832-ba17-01a06575a800	morning_in	in	02:00:00	12:00:00	08:00:00	0	1	2026-10-23 13:17:51.920476+07	2026-10-23 13:17:51.920476+07
7e4a8a6b-aa7d-4331-a48f-4218340ad568	lunch_out	lunch	12:00:00	12:30:00	\N	\N	2	2026-10-23 13:17:51.920476+07	2026-10-23 13:17:51.920476+07
6b5a0b58-c378-42a1-a643-02b1f07b34a6	afternoon_in	in	12:30:00	13:30:00	13:00:00	0	3	2026-10-23 13:17:51.920476+07	2026-10-23 13:17:51.920476+07
1bcc9586-b180-4eb9-8a96-8a6c9c996740	leave	out	16:30:00	23:00:00	17:00:00	0	4	2026-10-23 13:17:51.920476+07	2026-11-06 15:23:21.645308+07
\.


--
-- Data for Name: certifications; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.certifications (id, member_id, cert_name, cert_number, issuing_body, category, issue_date, expiry_date, status, document_url, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: clock_attendance; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.clock_attendance (id, user_id, clock_type, "timestamp", selfie_storage_key, latitude, longitude, accuracy, biometric_verified, notes, created_at, created_by, working_schedule_id, late_minutes, early_departure_minutes, overtime_minutes, checkout_type) FROM stdin;
a429ef00-8db9-4af5-965b-9ce6835aa4de	81c34f06-18d1-45cc-9216-2a5f94e50fab	clock_in	2026-10-28 15:22:57.112+07	\N	7.890000	98.398100	25000.00	f	\N	2026-10-28 15:22:57.13918+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	\N	\N	\N	\N	\N
\.


--
-- Data for Name: company_holidays; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.company_holidays (id, holiday_date, name, holiday_type, is_paid, ot_rule, ot_multiplier, notes, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: company_working_schedule_days; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.company_working_schedule_days (id, schedule_id, day_of_week, is_working_day, start_time, end_time, hours_per_day) FROM stdin;
\.


--
-- Data for Name: company_working_schedules; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.company_working_schedules (id, name, effective_date, notes, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: compensation; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.compensation (id, employee_id, compensation_type, base_salary, payment_frequency, effective_date, notes, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: device_scans; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.device_scans (id, device_id, machine_no, device_user_code, user_id, scanned_at, received_at, work_date, window_code, counted, not_counted_reason, flag, late_minutes, early_leave_minutes, created_at, source, client_request_id, latitude, longitude, accuracy, over_time, photo_storage_key) FROM stdin;
e7b2f666-659f-4439-b9eb-6098b356193a	6811811116	1	506001	\N	2026-11-14 13:12:22+07	2026-11-14 16:42:09.046+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:09.045991+07	fingerprint	\N	\N	\N	\N	\N	\N
40b591f7-4aa3-4137-890e-d9f86f1427b1	6811811116	1	26090201	\N	2026-11-14 17:01:00+07	2026-11-14 17:01:21.807+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 17:01:21.803444+07	fingerprint	\N	\N	\N	\N	\N	\N
c56db8b2-a252-46b8-8380-df757b96754c	6811811116	1	2611091	\N	2026-11-14 17:02:14+07	2026-11-14 17:02:35.923+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 17:02:35.920628+07	fingerprint	\N	\N	\N	\N	\N	\N
53e1ce3d-9cb5-4a5a-8ea5-8bf7b05ae568	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-07 12:47:58+07	2026-11-07 12:48:07.834+07	2026-11-07	afternoon_in	t	\N	\N	\N	\N	2026-11-07 12:48:07.829248+07	fingerprint	\N	\N	\N	\N	\N	\N
0807cd02-a920-4f1a-8c7f-11bdeb7a2e82	6811811116	1	26090201	\N	2026-11-09 07:48:17+07	2026-11-09 07:48:30.494+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:48:30.490493+07	fingerprint	\N	\N	\N	\N	\N	\N
8a1d2385-0103-4fe6-b43d-ea75ea6b6528	6811811116	1	260817	\N	2026-11-14 10:09:17+07	2026-11-14 16:42:04.306+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:04.305419+07	fingerprint	\N	\N	\N	\N	\N	\N
681c59a7-04e9-4763-a32a-c1a395f31319	6811811116	1	2611021	\N	2026-11-14 10:10:11+07	2026-11-14 16:42:04.516+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:04.515608+07	fingerprint	\N	\N	\N	\N	\N	\N
85ca77f5-25c0-4ae4-80c0-b244fa29a74c	6811811116	1	260817	\N	2026-11-14 10:28:33+07	2026-11-14 16:42:04.716+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:04.716095+07	fingerprint	\N	\N	\N	\N	\N	\N
775dab06-999b-4144-841a-6af8601da053	6811811116	1	2611021	\N	2026-11-14 10:28:38+07	2026-11-14 16:42:04.936+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:04.935982+07	fingerprint	\N	\N	\N	\N	\N	\N
bfac3894-e3ee-4793-aa80-29e455c10ffb	6811811116	1	2611022	\N	2026-11-14 10:28:50+07	2026-11-14 16:42:05.146+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:05.145924+07	fingerprint	\N	\N	\N	\N	\N	\N
3e4901ca-92ca-40b4-91be-d52bb0a0fdab	6811811116	1	2611091	\N	2026-11-14 12:02:36+07	2026-11-14 16:42:05.356+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:05.356043+07	fingerprint	\N	\N	\N	\N	\N	\N
ef1c51dc-001f-4339-a56e-74f84de6b823	6811811116	1	260817	\N	2026-11-14 12:07:14+07	2026-11-14 16:42:05.566+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:05.566127+07	fingerprint	\N	\N	\N	\N	\N	\N
0e57f50a-369c-48ef-af97-ee02b52f9cdf	6811811116	1	2611021	\N	2026-11-14 17:02:22+07	2026-11-14 17:02:43.941+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 17:02:43.94127+07	fingerprint	\N	\N	\N	\N	\N	\N
d1e10205-9e0b-4125-8dae-19e78415f363	6811811116	1	260831	\N	2026-10-26 07:18:16+07	2026-10-26 07:18:16.172+07	2026-10-26	morning_in	t	\N	\N	\N	\N	2026-10-26 08:58:16.162004+07	fingerprint	\N	\N	\N	\N	\N	\N
6a63417d-26c3-4cb4-b619-c38443bd73b2	6811811116	1	506001	\N	2026-11-14 15:40:34+07	2026-11-14 16:42:09.266+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:09.265953+07	fingerprint	\N	\N	\N	\N	\N	\N
b97dc7cf-c30e-4dfd-b098-71ba27556f54	6811811116	1	2610101	\N	2026-10-26 11:33:53+07	2026-10-26 11:33:54.199+07	2026-10-26	morning_in	t	\N	\N	213	\N	2026-10-26 11:33:54.196111+07	fingerprint	\N	\N	\N	\N	\N	\N
98691efe-8676-40d8-8225-8f1ae7b6404b	6811811116	1	2611021	\N	2026-11-14 12:07:41+07	2026-11-14 16:42:06.016+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:06.016072+07	fingerprint	\N	\N	\N	\N	\N	\N
ac6adb06-16cf-4fd7-9f53-d85dde5cbb94	6811811116	1	26090201	\N	2026-11-14 12:07:52+07	2026-11-14 16:42:06.227+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:06.22636+07	fingerprint	\N	\N	\N	\N	\N	\N
35760684-e9f0-4469-8e69-6700a9e37af9	6811811116	1	260817	\N	2026-11-14 13:00:49+07	2026-11-14 16:42:08.186+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:08.186186+07	fingerprint	\N	\N	\N	\N	\N	\N
aaff308a-71d5-48fa-a129-fa4db5b93692	6811811116	1	2609121	\N	2026-10-23 13:53:51+07	2026-10-23 13:53:56.617+07	2026-10-23	\N	f	outside_window	first_scan_not_in_entry_window	\N	\N	2026-10-23 13:53:56.615636+07	fingerprint	\N	\N	\N	\N	\N	\N
25f86f6e-644a-4208-8c3c-e3a6e83c212a	6811811116	1	2611021	\N	2026-11-14 13:00:55+07	2026-11-14 16:42:08.397+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:08.396713+07	fingerprint	\N	\N	\N	\N	\N	\N
51502eca-651e-4156-ab6e-8862aadeb991	6811811116	1	260831	\N	2026-10-26 09:00:47+07	2026-10-26 09:00:47.813+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 09:00:47.811499+07	fingerprint	\N	\N	\N	\N	\N	\N
3730d691-d761-44db-9a5a-30f098d53ef8	6811811116	1	26090201	\N	2026-11-14 15:51:08+07	2026-11-14 16:42:09.906+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:09.906064+07	fingerprint	\N	\N	\N	\N	\N	\N
479177fa-8b8a-4ae6-9827-27da908876a3	6811811116	1	506001	\N	2026-11-14 12:09:09+07	2026-11-14 16:42:06.876+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:06.875538+07	fingerprint	\N	\N	\N	\N	\N	\N
4f8b2c8f-ba62-4ac9-b002-f5a35d1ed92d	6811811116	1	2611022	\N	2026-11-14 12:13:26+07	2026-11-14 16:42:07.096+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:07.095856+07	fingerprint	\N	\N	\N	\N	\N	\N
d783dddd-fc8f-45ab-b7ae-294dc4cb80ba	6811811116	1	2511033	\N	2026-10-23 13:54:49+07	2026-10-23 13:54:51.558+07	2026-10-23	\N	f	outside_window	first_scan_not_in_entry_window	\N	\N	2026-10-23 13:54:51.55794+07	fingerprint	\N	\N	\N	\N	\N	\N
f4f2093e-b90f-4183-b16b-2856dab4bc30	6811811116	1	26090201	\N	2026-10-23 13:56:16+07	2026-10-23 13:56:18.552+07	2026-10-23	\N	f	outside_window	first_scan_not_in_entry_window	\N	\N	2026-10-23 13:56:18.550111+07	fingerprint	\N	\N	\N	\N	\N	\N
8327fbd2-e035-4e54-8a84-7d28f80c77ca	6811811116	1	26090201	\N	2026-11-14 12:56:29+07	2026-11-14 16:42:07.316+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:07.316042+07	fingerprint	\N	\N	\N	\N	\N	\N
4184f506-484b-44c1-9878-99092cc43016	6811811116	1	2611022	\N	2026-11-14 12:58:42+07	2026-11-14 16:42:07.526+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:07.525961+07	fingerprint	\N	\N	\N	\N	\N	\N
3d18a096-65c9-4087-bf8e-e5101bd33d4b	6811811116	1	506001	\N	2026-10-26 12:06:02+07	2026-10-26 12:06:02.669+07	2026-10-26	lunch_out	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-26 12:06:02.666788+07	fingerprint	\N	\N	\N	\N	\N	\N
dee191bc-c8f6-420e-8643-6428ce9bccc5	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-14 12:07:59+07	2026-11-14 16:42:06.436+07	2026-11-14	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:42:06.43612+07	fingerprint	\N	\N	\N	\N	\N	\N
cc4cfc68-3009-4fd8-aef3-7749b10948c0	6811811116	1	506001	\N	2026-10-26 13:00:27+07	2026-10-26 13:00:28.024+07	2026-10-26	afternoon_in	t	\N	\N	\N	\N	2026-10-26 13:00:28.022544+07	fingerprint	\N	\N	\N	\N	\N	\N
f265188e-772b-4a52-9644-15d99b820ae6	6811811116	1	2609261	\N	2026-10-23 17:10:01+07	2026-10-23 17:32:35.381+07	2026-10-23	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-23 17:32:35.376263+07	fingerprint	\N	\N	\N	\N	10	\N
574da46c-f3a7-40fa-8804-973457dd5598	6811811116	1	2611091	\N	2026-11-14 13:01:15+07	2026-11-14 16:42:08.616+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:08.615966+07	fingerprint	\N	\N	\N	\N	\N	\N
f9b486f4-0c93-472c-aa34-bf7480548d61	6811811116	1	2611163	\N	2026-11-16 07:54:04+07	2026-11-16 08:22:56.81+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:56.810512+07	fingerprint	\N	\N	\N	\N	\N	\N
94b84389-09e0-4265-bb2f-c1c15df316d5	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-14 07:48:08+07	2026-11-14 16:42:02.446+07	2026-11-14	morning_in	t	\N	\N	\N	\N	2026-11-14 16:42:02.44592+07	fingerprint	\N	\N	\N	\N	\N	\N
41c42e87-b14c-4d79-bf77-ac6d505ad25f	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-14 12:07:27+07	2026-11-14 16:42:05.787+07	2026-11-14	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:42:05.786344+07	fingerprint	\N	\N	\N	\N	\N	\N
cdf44709-41a4-4084-9d5b-03b1063517b2	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-14 13:00:05+07	2026-11-14 16:42:07.736+07	2026-11-14	afternoon_in	t	\N	\N	\N	\N	2026-11-14 16:42:07.736042+07	fingerprint	\N	\N	\N	\N	\N	\N
a9ebd7f2-2741-45d7-871b-014ebe0436c3	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-14 15:40:44+07	2026-11-14 16:42:09.486+07	2026-11-14	\N	f	outside_window	\N	\N	\N	2026-11-14 16:42:09.485818+07	fingerprint	\N	\N	\N	\N	\N	\N
6ede7c06-d10b-4ce5-88ec-4e6d111fbda3	6811811116	1	26090201	\N	2026-11-14 15:42:20+07	2026-11-14 16:42:09.696+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:09.695719+07	fingerprint	\N	\N	\N	\N	\N	\N
5470d736-6192-4727-97d6-94ae4b4a8bc0	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-14 18:05:06+07	2026-11-14 18:05:28.889+07	2026-11-14	leave	t	\N	\N	\N	\N	2026-11-14 18:05:28.885513+07	fingerprint	\N	\N	\N	\N	65	\N
8bd46187-e3d1-4c89-9cd7-90b032dfa6b6	6811811116	1	2611162	\N	2026-11-16 07:53:13+07	2026-11-16 08:22:56.594+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:56.591405+07	fingerprint	\N	\N	\N	\N	\N	\N
52845d81-fad0-4657-a2ec-78fee506f03d	6811811116	1	2610101	\N	2026-10-26 17:06:59+07	2026-10-26 17:07:45.086+07	2026-10-26	leave	t	\N	\N	\N	\N	2026-10-26 17:07:45.083999+07	fingerprint	\N	\N	\N	\N	6	\N
ef6b5cc7-8914-44f8-80e0-852704a0963a	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-14 12:08:05+07	2026-11-14 16:42:06.657+07	2026-11-14	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:42:06.656362+07	fingerprint	\N	\N	\N	\N	\N	\N
ee6cbf88-63cc-47f8-b56a-3309eb69e082	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-14 13:10:43+07	2026-11-14 16:42:08.826+07	2026-11-14	afternoon_in	t	\N	\N	10	\N	2026-11-14 16:42:08.826177+07	fingerprint	\N	\N	\N	\N	\N	\N
1d2fcbf1-f9ce-495e-910e-15365471e5a1	6811811116	1	260817	\N	2026-11-14 17:31:34+07	2026-11-14 17:31:56.033+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 17:31:56.028623+07	fingerprint	\N	\N	\N	\N	\N	\N
68ee83e3-b5b4-4751-9be5-bddfc366bea6	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-14 13:00:12+07	2026-11-14 16:42:07.955+07	2026-11-14	afternoon_in	t	\N	\N	\N	\N	2026-11-14 16:42:07.955419+07	fingerprint	\N	\N	\N	\N	\N	\N
111888b9-6dd9-4d1f-9e7f-4437fa1f8276	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-14 16:14:07+07	2026-11-14 16:42:10.116+07	2026-11-14	\N	f	outside_window	\N	\N	\N	2026-11-14 16:42:10.116054+07	fingerprint	\N	\N	\N	\N	\N	\N
d70daa8f-7132-462b-904f-c8fdbe89b426	6811811116	1	506001	\N	2026-11-14 17:43:10+07	2026-11-14 17:43:32.978+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 17:43:32.974912+07	fingerprint	\N	\N	\N	\N	\N	\N
f43d91a1-a12d-4bfa-9c3c-69d90c74d5e6	6811811116	1	2610281	\N	2026-11-16 08:18:26+07	2026-11-16 08:22:57.022+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:57.02117+07	fingerprint	\N	\N	\N	\N	\N	\N
d071d392-c895-42ba-9054-df17f6c5e670	6811811116	1	260831	\N	2026-10-23 13:23:10+07	2026-10-23 13:23:13.534+07	2026-10-23	afternoon_in	t	\N	\N	23	\N	2026-10-23 13:23:13.531576+07	fingerprint	\N	\N	\N	\N	\N	\N
f360dca5-c0ec-4877-9211-503fad3bdb24	6811811116	1	260831	\N	2026-10-23 13:27:49+07	2026-10-23 13:27:51.496+07	2026-10-23	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-10-23 13:27:51.493736+07	fingerprint	\N	\N	\N	\N	\N	\N
b3417199-870d-4af4-974e-377147574d3e	6811811116	1	606001	\N	2026-10-23 17:34:32+07	2026-10-23 17:34:38.192+07	2026-10-23	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-23 17:34:38.188396+07	fingerprint	\N	\N	\N	\N	34	\N
0a46ec6e-aa5e-4f5d-b70b-a7839300ad12	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-04 17:00:00+07	2026-11-07 11:13:21.111+07	2026-11-04	leave	t	\N	\N	\N	\N	2026-11-07 11:13:20.949496+07	app	ed19bfcf-fdce-4a93-9e02-0c22d993717c	\N	\N	\N	\N	\N
655e972f-f812-40fa-908b-4a4a3e0502e8	6811811116	1	2611021	\N	2026-11-07 12:48:11+07	2026-11-07 12:48:20.427+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-07 12:48:20.422181+07	fingerprint	\N	\N	\N	\N	\N	\N
58fc9b31-8528-4256-8c12-648039cbd1d8	6811811116	1	260817	\N	2026-11-07 13:00:40+07	2026-11-09 07:22:02.262+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:02.157002+07	fingerprint	\N	\N	\N	\N	\N	\N
2cdbe46b-7b41-486e-abbb-804795315080	6811811116	1	2611091	\N	2026-11-11 10:04:05+07	2026-11-14 16:41:18.308+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:18.288564+07	fingerprint	\N	\N	\N	\N	\N	\N
ac7cd2ce-4d60-4832-a108-198be626677c	6811811116	1	260831	\N	2026-10-26 12:36:14+07	2026-10-26 12:36:14.706+07	2026-10-26	afternoon_in	t	\N	\N	\N	\N	2026-10-26 12:36:14.704322+07	fingerprint	\N	\N	\N	\N	\N	\N
4e01181b-2709-4c0a-8dd0-b5070ddffaa8	6811811116	1	2611022	\N	2026-11-11 10:08:13+07	2026-11-14 16:41:18.548+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:18.547302+07	fingerprint	\N	\N	\N	\N	\N	\N
591326df-2b24-46e9-87e9-7d5c61652f23	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-07 13:00:57+07	2026-11-09 07:22:03.858+07	2026-11-07	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-09 07:22:03.856556+07	fingerprint	\N	\N	\N	\N	\N	\N
2069caf3-f99a-4bc3-b7f7-6f4a4660682d	6811811116	1	260831	\N	2026-10-26 13:00:23+07	2026-10-26 13:00:23.931+07	2026-10-26	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 13:00:23.929569+07	fingerprint	\N	\N	\N	\N	\N	\N
e02b8725-1094-47cf-9465-0bfe383e116c	6811811116	1	260817	\N	2026-11-09 07:49:02+07	2026-11-09 07:49:15.737+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:49:15.732744+07	fingerprint	\N	\N	\N	\N	\N	\N
9f940b77-2600-4c6f-88d8-150f8d12894e	6811811116	1	26061601	\N	2026-10-27 07:18:40+07	2026-10-27 07:18:43.724+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:18:43.699835+07	fingerprint	\N	\N	\N	\N	\N	\N
da728890-e325-4ff7-b2ab-33f2db71288c	6811811116	1	260817	\N	2026-11-11 12:07:44+07	2026-11-14 16:41:21.618+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:21.617579+07	fingerprint	\N	\N	\N	\N	\N	\N
11a2144d-bd44-402b-a280-6d89fb3e2f69	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-11 12:07:50+07	2026-11-14 16:41:21.837+07	2026-11-11	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:41:21.836807+07	fingerprint	\N	\N	\N	\N	\N	\N
8a37b380-65fb-4aad-bedc-9b81cddead4d	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-11 12:21:24+07	2026-11-14 16:41:22.487+07	2026-11-11	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:22.486962+07	fingerprint	\N	\N	\N	\N	\N	\N
eefca42a-305d-46c7-afcc-4b569f66e35f	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-09 17:00:00+07	2026-11-11 08:17:03.386+07	2026-11-09	leave	t	\N	\N	\N	\N	2026-11-11 08:17:03.337253+07	app	09d0f900-f4c9-4ca0-be3e-eb551d60e596	\N	\N	\N	\N	\N
2d2573fb-b1b0-4e41-9418-98f833d770d9	6811811116	1	260817	\N	2026-11-11 10:11:01+07	2026-11-14 16:41:18.978+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:18.97708+07	fingerprint	\N	\N	\N	\N	\N	\N
88822a02-4104-47e4-8834-fdc013ff693c	6811811116	1	2611021	\N	2026-11-11 10:11:14+07	2026-11-14 16:41:19.187+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:19.186766+07	fingerprint	\N	\N	\N	\N	\N	\N
c2089850-2e55-4cd8-b8b7-9c5ec6491adf	6811811116	1	260831	\N	2026-10-26 18:06:48+07	2026-10-26 18:07:33.571+07	2026-10-26	leave	t	\N	\N	\N	\N	2026-10-26 18:07:33.56892+07	fingerprint	\N	\N	\N	\N	66	\N
83ec121d-4125-4889-807a-428aa64c7613	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-10 07:46:52.747+07	2026-11-10 07:46:52.749+07	2026-11-10	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-10 07:46:52.748056+07	app	e0e12ede-89ca-4efe-bb21-a2600446585b	\N	\N	\N	\N	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-10/ee521b8c-db3f-4531-997a-c70b30af1d2a.jpg
e444926f-4bf0-47ab-902c-4be51570cb2f	6811811116	1	2611091	\N	2026-11-11 10:14:06+07	2026-11-14 16:41:19.399+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:19.398995+07	fingerprint	\N	\N	\N	\N	\N	\N
9b85fd9b-938a-4f97-976c-1fe19bf1ceee	6811811116	1	2611022	\N	2026-11-11 10:25:06+07	2026-11-14 16:41:19.617+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:19.616916+07	fingerprint	\N	\N	\N	\N	\N	\N
6ca3cc58-edcd-4794-bfe9-8afe7a201bad	6811811116	1	260817	\N	2026-11-11 10:26:31+07	2026-11-14 16:41:19.828+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:19.827478+07	fingerprint	\N	\N	\N	\N	\N	\N
40d9b85c-83a6-4124-834f-45cffb65a934	6811811116	1	2611021	\N	2026-11-11 10:26:36+07	2026-11-14 16:41:20.037+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:20.036873+07	fingerprint	\N	\N	\N	\N	\N	\N
b2ad85ec-9e0a-41b7-9510-6b1ee4bbd18a	6811811116	1	26090201	\N	2026-11-11 10:44:49+07	2026-11-14 16:41:20.248+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:20.247961+07	fingerprint	\N	\N	\N	\N	\N	\N
74514426-c5c7-4fc3-b1ed-a68d8106ccfe	6811811116	1	26090201	\N	2026-11-11 10:57:36+07	2026-11-14 16:41:20.459+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:20.458318+07	fingerprint	\N	\N	\N	\N	\N	\N
fa5c4804-52d6-42e2-b805-31f18cfb7ea8	6811811116	1	2610171	\N	2026-10-26 18:18:11+07	2026-10-27 07:13:15.301+07	2026-10-26	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-27 07:13:15.198223+07	fingerprint	\N	\N	\N	\N	78	\N
848a15b0-9eae-44cf-892a-d0274c1ffa9f	6811811116	1	506001	\N	2026-11-11 12:07:21+07	2026-11-14 16:41:20.887+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:20.88688+07	fingerprint	\N	\N	\N	\N	\N	\N
72244186-dd8e-46d5-b4dd-ed2d666347e9	6811811116	1	2611021	\N	2026-11-11 12:07:36+07	2026-11-14 16:41:21.407+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:21.406961+07	fingerprint	\N	\N	\N	\N	\N	\N
a3990b01-40dc-48c9-8261-8d7842cd7751	6811811116	1	2611022	\N	2026-11-11 12:09:21+07	2026-11-14 16:41:22.268+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:22.26706+07	fingerprint	\N	\N	\N	\N	\N	\N
b62949ed-7ee7-4bcf-8734-a2588c022331	6811811116	1	26090201	\N	2026-11-11 12:58:37+07	2026-11-14 16:41:22.907+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:22.906661+07	fingerprint	\N	\N	\N	\N	\N	\N
7fe17d6f-63ca-4507-86fa-b1f5e82c426e	6811811116	1	26090201	\N	2026-11-11 12:08:56+07	2026-11-14 16:41:22.057+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:22.056838+07	fingerprint	\N	\N	\N	\N	\N	\N
e15fec16-0327-41a6-bd5a-d3214d78b0d2	6811811116	1	2610171	\N	2026-10-27 07:21:37+07	2026-10-27 07:21:43.014+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:21:43.011788+07	fingerprint	\N	\N	\N	\N	\N	\N
531a1026-4dd1-4777-8c20-7ea1829f3eee	6811811116	1	260817	\N	2026-11-11 13:04:04+07	2026-11-14 16:41:23.422+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:23.421547+07	fingerprint	\N	\N	\N	\N	\N	\N
ec073ad9-4053-48d6-8da2-cbc8a1156ee9	6811811116	1	606001	\N	2026-10-28 07:39:10+07	2026-10-28 08:28:11.652+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:11.651096+07	fingerprint	\N	\N	\N	\N	\N	\N
1d775676-71af-47ca-baba-c62f9b740d48	6811811116	1	2611022	\N	2026-11-11 12:38:31+07	2026-11-14 16:41:22.698+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:22.697212+07	fingerprint	\N	\N	\N	\N	\N	\N
303c7067-6cad-41f1-9c4d-eeecd97423c5	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-11 10:10:56+07	2026-11-14 16:41:18.748+07	2026-11-11	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:18.747091+07	fingerprint	\N	\N	\N	\N	\N	\N
705b033d-0c3b-4399-9b65-3c26b00e0149	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-11 17:00:00+07	2026-11-13 18:00:19.494+07	2026-11-11	leave	t	\N	\N	\N	\N	2026-11-13 18:00:19.324215+07	app	01031ad9-5571-48c1-b3c6-8aea5c1fe342	\N	\N	\N	\N	\N
61fe3e8e-5798-4126-ab0d-f8baecf9388f	6811811116	1	260817	\N	2026-10-27 07:48:43+07	2026-10-27 07:49:19.967+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:49:19.967553+07	fingerprint	\N	\N	\N	\N	\N	\N
1a22c430-11b3-4a37-a101-1a31eef94fc2	6811811116	1	260817	\N	2026-10-27 12:36:53+07	2026-10-27 12:36:56.178+07	2026-10-27	afternoon_in	t	\N	\N	\N	\N	2026-10-27 12:36:56.177077+07	fingerprint	\N	\N	\N	\N	\N	\N
8d5a3ffb-41ec-4efb-a9d4-d9ab6d26499f	6811811116	1	260817	\N	2026-10-27 12:53:49+07	2026-10-27 12:54:00.323+07	2026-10-27	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-10-27 12:54:00.321863+07	fingerprint	\N	\N	\N	\N	\N	\N
49012d0a-1324-4c36-998e-b83340fdc763	6811811116	1	2511033	\N	2026-10-28 07:54:36+07	2026-10-28 08:28:15.686+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:15.68499+07	fingerprint	\N	\N	\N	\N	\N	\N
e7294c39-b4bc-4a4f-852d-e2a608d85c29	6811811116	1	2609121	\N	2026-10-27 07:35:36+07	2026-10-27 07:35:39.066+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:35:39.064962+07	fingerprint	\N	\N	\N	\N	\N	\N
c7c35f26-d9fe-4171-b8f5-77492df4d8aa	6811811116	1	2609121	\N	2026-10-27 12:34:04+07	2026-10-27 12:34:11.527+07	2026-10-27	afternoon_in	t	\N	\N	\N	\N	2026-10-27 12:34:11.497466+07	fingerprint	\N	\N	\N	\N	\N	\N
1b87aac9-9599-41c4-b164-1965824ef649	6811811116	1	2609261	\N	2026-10-27 07:10:27+07	2026-10-27 07:13:18.582+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:13:18.580811+07	fingerprint	\N	\N	\N	\N	\N	\N
5d018154-6c9c-4bf4-b0e6-ce405c81ac1a	6811811116	1	2609121	\N	2026-10-27 13:18:19+07	2026-10-27 13:19:22.179+07	2026-10-27	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-10-27 13:19:22.01836+07	fingerprint	\N	\N	\N	\N	\N	\N
3d58770d-626d-4a32-871f-0072fc8a0d3c	6811811116	1	606001	\N	2026-10-27 07:29:07+07	2026-10-27 07:29:09.24+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:29:09.238222+07	fingerprint	\N	\N	\N	\N	\N	\N
3112fc66-985a-4a9b-92cd-0e252da7f1f4	6811811116	1	506001	\N	2026-10-28 07:54:48+07	2026-10-28 08:28:16.206+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:16.20427+07	fingerprint	\N	\N	\N	\N	\N	\N
2e4e53c6-c074-416d-9bee-ccb53ac5758f	6811811116	1	260831	\N	2026-10-28 07:20:49+07	2026-10-28 08:28:04.389+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:04.386396+07	fingerprint	\N	\N	\N	\N	\N	\N
4667c8ba-3b73-41d0-898c-c2d0239c7e5f	6811811116	1	260831	\N	2026-10-28 08:18:58+07	2026-10-28 08:28:20.384+07	2026-10-28	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-28 08:28:20.383431+07	fingerprint	\N	\N	\N	\N	\N	\N
3d05528a-4152-494a-ad75-4355b12dc005	6811811116	1	260817	\N	2026-11-07 17:20:13+07	2026-11-09 07:22:17.476+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:17.475371+07	fingerprint	\N	\N	\N	\N	\N	\N
15d394dc-6ab9-4677-abe6-ff3d58772302	6811811116	1	606001	\N	2026-10-29 07:24:47+07	2026-11-02 14:18:29.441+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:29.441621+07	fingerprint	\N	\N	\N	\N	\N	\N
226dd6bf-0771-49e7-8de1-14a438fbfb07	6811811116	1	2611022	\N	2026-11-07 17:20:32+07	2026-11-09 07:22:21.622+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:21.621568+07	fingerprint	\N	\N	\N	\N	\N	\N
9789a194-822c-450a-bca0-8c6f9767a1dc	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-07 13:02:00+07	2026-11-09 07:22:07.936+07	2026-11-07	afternoon_in	t	\N	\N	2	\N	2026-11-09 07:22:07.935751+07	fingerprint	\N	\N	\N	\N	\N	\N
673c77e5-9f8d-445c-ac3e-a1d8598e3127	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-07 11:13:33+07	2026-11-07 11:13:42.601+07	2026-11-07	morning_in	t	\N	\N	193	\N	2026-11-07 11:13:42.600294+07	fingerprint	\N	\N	\N	\N	\N	\N
02ce89ee-95ff-4c2f-ab5c-4466d4803573	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-07 12:53:17.744+07	2026-11-07 12:53:17.745+07	2026-11-07	afternoon_in	t	\N	\N	\N	\N	2026-11-07 12:53:17.744284+07	app	aa2a39ef-d9a3-498e-9c19-6534ef1dae0a	7.9257947	98.395459	14.057000160217285	\N	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-07/3e9985f8-6f75-4fbf-a168-564581c15f0c.jpg
12724b39-20fd-4a8b-8136-f8f0a0e5d15e	6811811116	1	506001	\N	2026-11-09 07:49:35+07	2026-11-09 07:49:49.103+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:49:49.099483+07	fingerprint	\N	\N	\N	\N	\N	\N
15e39c83-a774-49e1-bb7d-b587a46ec471	6811811116	1	506001	\N	2026-10-30 07:51:21+07	2026-11-02 14:18:42.967+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:42.967016+07	fingerprint	\N	\N	\N	\N	\N	\N
8a2b21f8-4583-4de7-8050-7d69e01f32d3	6811811116	1	506001	\N	2026-11-09 12:04:06+07	2026-11-11 09:12:05.576+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:05.570885+07	fingerprint	\N	\N	\N	\N	\N	\N
667dd2ca-7034-466d-a65b-0fd265caffa2	6811811116	1	2611022	\N	2026-11-09 17:37:13+07	2026-11-11 09:12:40.927+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:40.927045+07	fingerprint	\N	\N	\N	\N	\N	\N
8624bcb9-4dc4-4850-81d9-31b3c29c2b4a	6811811116	1	2611022	\N	2026-11-07 13:01:35+07	2026-11-09 07:22:07.419+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:07.415783+07	fingerprint	\N	\N	\N	\N	\N	\N
4609a3cc-2a29-4e17-adbd-ff9d519859cd	6811811116	1	26090201	\N	2026-10-30 07:48:30+07	2026-11-02 14:18:42.327+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:42.326914+07	fingerprint	\N	\N	\N	\N	\N	\N
437204f4-be8c-44cb-9cd3-db89afbecae5	6811811116	1	2611021	\N	2026-11-11 13:04:15+07	2026-11-14 16:41:23.867+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:23.866364+07	fingerprint	\N	\N	\N	\N	\N	\N
c71180e1-dfbb-4431-80a1-8eb43ebe2a6d	6811811116	1	2611091	\N	2026-11-09 13:02:21+07	2026-11-11 09:12:25.862+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:25.861806+07	fingerprint	\N	\N	\N	\N	\N	\N
5f44f5e6-5a32-4164-860c-a24b1fad7141	6811811116	1	26090201	\N	2026-11-07 13:02:53+07	2026-11-09 07:22:08.79+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:08.790042+07	fingerprint	\N	\N	\N	\N	\N	\N
e4ed3da1-a184-4608-80f7-5688f99ece5f	6811811116	1	506001	\N	2026-11-07 13:04:40+07	2026-11-09 07:22:12.3+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:12.299527+07	fingerprint	\N	\N	\N	\N	\N	\N
8e2c941c-0c8b-4c3d-8b67-41e9b6472bfd	6811811116	1	2609261	\N	2026-10-30 07:06:29+07	2026-11-02 14:18:41.077+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:41.077333+07	fingerprint	\N	\N	\N	\N	\N	\N
ae7d1631-1bd7-422b-af7f-cf1ae8757db8	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-30 07:04:43+07	2026-11-02 14:18:40.867+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:40.86726+07	fingerprint	\N	\N	\N	\N	\N	\N
264ccaf5-7658-4424-bdbf-c61737783e31	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-09 17:04:09+07	2026-11-11 09:12:38.993+07	2026-11-09	leave	t	\N	\N	\N	\N	2026-11-11 09:12:38.992743+07	fingerprint	\N	\N	\N	\N	4	\N
326def17-838a-4fbc-a567-ecc59f8aa518	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-07 17:14:07+07	2026-11-09 07:22:14.918+07	2026-11-07	leave	t	\N	\N	\N	\N	2026-11-09 07:22:14.917748+07	fingerprint	\N	\N	\N	\N	14	\N
79f62916-befd-478a-a658-d92c81f63482	6811811116	1	2610281	\N	2026-11-07 17:19:54+07	2026-11-09 07:22:15.136+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:15.135212+07	fingerprint	\N	\N	\N	\N	\N	\N
1133b737-9f22-47d1-8db7-5c4c02684c0a	6811811116	1	2611091	\N	2026-11-09 12:08:57+07	2026-11-11 09:12:18.572+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:18.570338+07	fingerprint	\N	\N	\N	\N	\N	\N
97e0971a-f87a-40b6-ab67-dd7de0f9c34f	6811811116	1	260817	\N	2026-11-09 12:11:01+07	2026-11-11 09:12:20.713+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:20.712552+07	fingerprint	\N	\N	\N	\N	\N	\N
576bdd49-1f9c-4ca0-9814-5b682f90be8e	6811811116	1	2610281	\N	2026-10-29 07:41:03+07	2026-11-02 14:18:34.267+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:34.267271+07	fingerprint	\N	\N	\N	\N	\N	\N
73a3180c-389f-45fd-8e04-d50ffc8d0571	6811811116	1	2610281	\N	2026-11-09 17:04:25+07	2026-11-11 09:12:40.516+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:40.515495+07	fingerprint	\N	\N	\N	\N	\N	\N
521a3e13-1975-405c-b112-5009cc2a0850	6811811116	1	260817	\N	2026-10-29 07:52:31+07	2026-11-02 14:18:35.577+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:35.57705+07	fingerprint	\N	\N	\N	\N	\N	\N
1e481b84-923f-4247-8b6c-668c6ee49e8a	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-09 12:18:29+07	2026-11-11 09:12:21.839+07	2026-11-09	lunch_out	t	\N	\N	\N	\N	2026-11-11 09:12:21.837874+07	fingerprint	\N	\N	\N	\N	\N	\N
49238508-058e-4157-a975-e7be1775406b	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-09 13:04:53+07	2026-11-11 09:12:32.725+07	2026-11-09	afternoon_in	t	\N	\N	4	\N	2026-11-11 09:12:32.724119+07	fingerprint	\N	\N	\N	\N	\N	\N
5ea0d1a4-ed06-4494-858e-7446aa937816	6811811116	1	506001	\N	2026-11-09 13:04:57+07	2026-11-11 09:12:32.928+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:32.927705+07	fingerprint	\N	\N	\N	\N	\N	\N
7029aa42-02c6-4c4e-9a47-d36694413c77	6811811116	1	260817	\N	2026-11-09 13:06:01+07	2026-11-11 09:12:37.467+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:37.466392+07	fingerprint	\N	\N	\N	\N	\N	\N
a8bf8151-c9bb-427a-9e8a-395979229d9a	6811811116	1	26090201	\N	2026-11-09 17:45:51+07	2026-11-11 09:12:50.837+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:50.836783+07	fingerprint	\N	\N	\N	\N	\N	\N
0bef15ed-8d80-4dd7-8435-26388e6fdf05	6811811116	1	606001	\N	2026-10-30 07:17:24+07	2026-11-02 14:18:41.277+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:41.277399+07	fingerprint	\N	\N	\N	\N	\N	\N
4753f472-4c12-4635-a4ea-591cad4b8517	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-09 17:06:12+07	2026-11-11 09:12:40.718+07	2026-11-09	leave	t	\N	\N	\N	\N	2026-11-11 09:12:40.717505+07	fingerprint	\N	\N	\N	\N	6	\N
17621da0-91b2-4ae1-b7ee-34c0308add19	6811811116	1	260817	\N	2026-10-29 12:28:15+07	2026-11-02 14:18:37.498+07	2026-10-29	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:37.497917+07	fingerprint	\N	\N	\N	\N	\N	\N
211f7821-bbed-42bd-a21a-ad9c75e454af	6811811116	1	260817	\N	2026-10-29 13:09:48+07	2026-11-02 14:18:38.317+07	2026-10-29	afternoon_in	t	\N	\N	9	\N	2026-11-02 14:18:38.3174+07	fingerprint	\N	\N	\N	\N	\N	\N
9e11c26a-dfa2-4908-8c2d-0a39148d69cc	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-09 17:42:23+07	2026-11-11 09:12:41.139+07	2026-11-09	leave	f	duplicate_in_window	\N	\N	\N	2026-11-11 09:12:41.138014+07	fingerprint	\N	\N	\N	\N	42	\N
f9d9d7b3-cd68-4d9b-a66d-0687c353d86e	6811811116	1	506001	\N	2026-11-09 17:43:59+07	2026-11-11 09:12:43.587+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:43.586781+07	fingerprint	\N	\N	\N	\N	\N	\N
2c7a1b77-b984-4328-a73c-a3aced247dd9	6811811116	1	2609261	\N	2026-10-29 07:01:04+07	2026-11-02 14:18:29.217+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:29.217556+07	fingerprint	\N	\N	\N	\N	\N	\N
4a162406-3d6b-40d6-935c-a887f1ab455b	6811811116	1	2611091	\N	2026-11-09 18:02:41+07	2026-11-11 09:12:51.946+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:51.945411+07	fingerprint	\N	\N	\N	\N	\N	\N
b8cd6a8a-c94c-454f-baa5-ecce5e67edd0	6811811116	1	260817	\N	2026-11-09 18:03:50+07	2026-11-11 09:12:52.148+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:52.147258+07	fingerprint	\N	\N	\N	\N	\N	\N
6f5dfa12-4f73-44b0-9b3b-39431d1ac756	6811811116	1	2610171	\N	2026-11-09 18:21:26+07	2026-11-11 09:12:59.271+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:12:59.269796+07	fingerprint	\N	\N	\N	\N	\N	\N
448568da-b445-4a45-baa6-afaf4fb1ec82	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-09 12:04:18+07	2026-11-11 09:12:14.035+07	2026-11-09	lunch_out	t	\N	\N	\N	\N	2026-11-11 09:12:14.033928+07	fingerprint	\N	\N	\N	\N	\N	\N
f40d49a5-57b4-47e5-a9fe-72b5d13d741e	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-09 12:18:44+07	2026-11-11 09:12:22.344+07	2026-11-09	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-11 09:12:22.343105+07	fingerprint	\N	\N	\N	\N	\N	\N
34c6c410-0a78-4e49-a896-257df3be6c29	6811811116	1	506001	\N	2026-11-11 13:10:30+07	2026-11-14 16:41:24.078+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:24.076795+07	fingerprint	\N	\N	\N	\N	\N	\N
9d5000f5-3190-401d-8827-1eed15d8a2ac	6811811116	1	26090201	\N	2026-10-29 07:49:15+07	2026-11-02 14:18:35.377+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:35.377331+07	fingerprint	\N	\N	\N	\N	\N	\N
85536781-4690-42fd-b9af-26a716d98fb4	6811811116	1	26090201	\N	2026-10-29 12:15:15+07	2026-11-02 14:18:35.798+07	2026-10-29	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:35.798079+07	fingerprint	\N	\N	\N	\N	\N	\N
83da9c9d-f951-44fe-8028-3e3793931c4a	6811811116	1	26090201	\N	2026-10-29 13:05:57+07	2026-11-02 14:18:37.898+07	2026-10-29	afternoon_in	t	\N	\N	5	\N	2026-11-02 14:18:37.898043+07	fingerprint	\N	\N	\N	\N	\N	\N
f2216d96-c7d2-4864-8533-c43b4dd5187a	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-29 07:26:59+07	2026-11-02 14:18:34.067+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:34.067492+07	fingerprint	\N	\N	\N	\N	\N	\N
318c1421-85a4-4c1e-a9fc-6a9031db413b	6811811116	1	26061601	\N	2026-10-30 07:23:17+07	2026-11-02 14:18:41.498+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:41.497789+07	fingerprint	\N	\N	\N	\N	\N	\N
c958a0d6-f761-4116-97c2-3e1866365b22	6811811116	1	26061601	\N	2026-10-29 07:47:28+07	2026-11-02 14:18:35.177+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:35.176848+07	fingerprint	\N	\N	\N	\N	\N	\N
5b34ba41-b41a-4899-b76a-66da5b813adc	6811811116	1	2610171	\N	2026-10-29 07:25:53+07	2026-11-02 14:18:33.871+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:33.87089+07	fingerprint	\N	\N	\N	\N	\N	\N
a811d709-7031-40c1-8312-c359abc8c52d	6811811116	1	2511033	\N	2026-10-29 07:43:46+07	2026-11-02 14:18:34.477+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:34.477369+07	fingerprint	\N	\N	\N	\N	\N	\N
db9a496a-0c7b-424a-82cf-c0a97afdb2d7	6811811116	1	2611022	\N	2026-11-09 07:51:40+07	2026-11-09 07:51:56.486+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:51:56.482639+07	fingerprint	\N	\N	\N	\N	\N	\N
65b355f5-ec69-41d4-add8-75768cb1ae73	6811811116	1	26061601	\N	2026-11-02 07:25:44+07	2026-11-02 14:18:53.247+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:53.247807+07	fingerprint	\N	\N	\N	\N	\N	\N
add1dea4-1f87-4c2c-a4a9-11e78cf3257a	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-10 07:07:41+07	2026-11-11 09:13:26.566+07	2026-11-10	morning_in	t	\N	\N	\N	\N	2026-11-11 09:13:26.566657+07	fingerprint	\N	\N	\N	\N	\N	\N
0d17ff79-62cf-40f8-83f4-a276a44bd261	6811811116	1	2511033	\N	2026-10-30 19:11:54+07	2026-11-02 14:18:46.208+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:46.208063+07	fingerprint	\N	\N	\N	\N	131	\N
627af204-7426-4051-bda0-99cc8bfc2fa2	6811811116	1	606001	\N	2026-10-31 19:26:45+07	2026-11-02 14:18:52.407+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:52.407867+07	fingerprint	\N	\N	\N	\N	146	\N
7951c654-1912-43d8-9176-bf250a7b0696	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-09 18:25:12+07	2026-11-11 09:13:22.52+07	2026-11-09	leave	f	duplicate_in_window	\N	\N	\N	2026-11-11 09:13:22.517058+07	fingerprint	\N	\N	\N	\N	85	\N
99b80e4e-c301-45f0-a906-f76204f7221b	6811811116	1	2611091	\N	2026-11-10 07:42:16+07	2026-11-11 09:13:40.066+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:13:40.066055+07	fingerprint	\N	\N	\N	\N	\N	\N
2f7d0884-46a6-455a-bf1c-5dc4baae95c0	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-09 18:31:26+07	2026-11-11 09:13:23.33+07	2026-11-09	leave	t	\N	\N	\N	\N	2026-11-11 09:13:23.33009+07	fingerprint	\N	\N	\N	\N	91	\N
f47dfafb-9ebb-42df-bee7-d5a4697820dc	6811811116	1	26061601	\N	2026-10-31 07:05:53+07	2026-11-02 14:18:47.257+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:47.257043+07	fingerprint	\N	\N	\N	\N	\N	\N
3c0a06f4-0ecf-4ad6-b54c-12bcc7c3506f	6811811116	1	2610281	\N	2026-11-10 07:43:50+07	2026-11-11 09:13:49.592+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:13:49.591791+07	fingerprint	\N	\N	\N	\N	\N	\N
9d12ba9e-fa1e-4d3c-9bfd-21a239c7da4d	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-11 18:00:59+07	2026-11-14 16:41:25.347+07	2026-11-11	leave	t	\N	\N	\N	\N	2026-11-14 16:41:25.347058+07	fingerprint	\N	\N	\N	\N	60	\N
b7e96449-d94b-4c2a-a8e4-5fd696b6c330	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-07 17:20:41+07	2026-11-09 07:22:33.465+07	2026-11-07	leave	t	\N	\N	\N	\N	2026-11-09 07:22:33.459784+07	fingerprint	\N	\N	\N	\N	20	\N
6c180303-e700-4e3d-b3bf-c2a38b182724	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-07 17:23:09+07	2026-11-09 07:22:34.576+07	2026-11-07	leave	t	\N	\N	\N	\N	2026-11-09 07:22:34.575267+07	fingerprint	\N	\N	\N	\N	23	\N
14a01e0d-ad3d-4531-9d6d-c00da8af5c00	6811811116	1	506001	\N	2026-11-07 17:34:18+07	2026-11-09 07:22:34.775+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:34.774885+07	fingerprint	\N	\N	\N	\N	\N	\N
83fba110-b4ab-469b-80e1-4a9042914cc0	6811811116	1	26090201	\N	2026-11-10 07:48:04+07	2026-11-11 09:13:54.328+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:13:54.327785+07	fingerprint	\N	\N	\N	\N	\N	\N
253d4411-ef7f-484f-a44b-caf9096d8c12	6811811116	1	506001	\N	2026-11-02 07:41:18+07	2026-11-02 14:18:54.077+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:54.076966+07	fingerprint	\N	\N	\N	\N	\N	\N
8b6c4cfd-b7c6-4458-80ec-089cceeef1ff	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-07 17:34:42+07	2026-11-09 07:22:34.986+07	2026-11-07	leave	t	\N	\N	\N	\N	2026-11-09 07:22:34.985411+07	fingerprint	\N	\N	\N	\N	34	\N
c950104a-f5a2-4f83-aca8-21c9c4fa67ec	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-10 07:40:36+07	2026-11-11 09:13:39.858+07	2026-11-10	morning_in	t	\N	\N	\N	\N	2026-11-11 09:13:39.858239+07	fingerprint	\N	\N	\N	\N	\N	\N
2f4e19d4-d2e5-4067-992f-b765f26272d9	6811811116	1	506001	\N	2026-11-10 07:13:24+07	2026-11-11 09:13:26.996+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:13:26.99642+07	fingerprint	\N	\N	\N	\N	\N	\N
fdcc1861-b59e-4562-9799-8f9157d76646	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-07 11:17:53+07	2026-11-07 11:18:02.122+07	2026-11-07	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:18:02.118448+07	fingerprint	\N	\N	\N	\N	\N	\N
e02dd3ad-7efa-43b5-958b-7b117917df24	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-07 17:22:04.173+07	2026-11-07 17:22:04.174+07	2026-11-07	leave	t	\N	\N	\N	\N	2026-11-07 17:22:04.172955+07	app	f056dcb9-9d4e-4f97-ac01-66186290320a	7.9257864	98.3954463	13.281999588012695	22	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-07/0d9a50a8-fa2d-4de7-ba08-a8f0db054f07.jpg
3d73bebf-f3a3-4fdb-9de1-2a6f27d2b613	6811811116	1	2610281	\N	2026-10-31 07:48:41+07	2026-11-02 14:18:48.076+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:48.076869+07	fingerprint	\N	\N	\N	\N	\N	\N
b57e3149-94a6-4117-bb6b-c185d2c8b8d9	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-07 17:34:52+07	2026-11-09 07:22:35.195+07	2026-11-07	leave	f	duplicate_in_window	\N	\N	\N	2026-11-09 07:22:35.194896+07	fingerprint	\N	\N	\N	\N	34	\N
d1465b4a-cbc5-44d6-afd5-604e184b767d	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-07 17:41:21+07	2026-11-09 07:22:37.507+07	2026-11-07	leave	t	\N	\N	\N	\N	2026-11-09 07:22:37.507713+07	fingerprint	\N	\N	\N	\N	41	\N
226dba73-a037-4115-ae99-b6699487d87f	6811811116	1	606001	\N	2026-11-07 17:41:28+07	2026-11-09 07:22:38.012+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:38.011937+07	fingerprint	\N	\N	\N	\N	\N	\N
a6eea177-7894-4f0f-ab48-eea6483ff80c	6811811116	1	260817	\N	2026-11-10 07:50:39+07	2026-11-11 09:13:54.846+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:13:54.846168+07	fingerprint	\N	\N	\N	\N	\N	\N
ae31f6f1-0e29-45d6-8251-354d5410f25b	6811811116	1	2611091	\N	2026-11-11 17:36:44+07	2026-11-14 16:41:24.277+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:24.276908+07	fingerprint	\N	\N	\N	\N	\N	\N
1deec0cb-6ac1-4af4-9510-35285f98d7eb	6811811116	1	2511033	\N	2026-11-02 07:40:56+07	2026-11-02 14:18:53.867+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:53.867012+07	fingerprint	\N	\N	\N	\N	\N	\N
3ad9a601-0f35-4df7-9511-9360d73c949d	6811811116	1	2610171	\N	2026-11-10 07:27:49+07	2026-11-11 09:13:36.481+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:13:36.481259+07	fingerprint	\N	\N	\N	\N	\N	\N
5fc116dd-7492-4621-98f4-2331b0e69c60	6811811116	1	2611021	\N	2026-11-10 07:31:20+07	2026-11-11 09:13:36.995+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:13:36.995926+07	fingerprint	\N	\N	\N	\N	\N	\N
b2c6ce45-04b9-4982-bac6-dc8de64d8669	6811811116	1	2611022	\N	2026-11-10 07:53:26+07	2026-11-11 09:14:02.075+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:02.075375+07	fingerprint	\N	\N	\N	\N	\N	\N
16d6d5a2-f33b-456e-9e5a-a4c6f8e4172b	6811811116	1	2611021	\N	2026-11-11 17:36:53+07	2026-11-14 16:41:24.487+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:24.486887+07	fingerprint	\N	\N	\N	\N	\N	\N
d2a14194-fdfc-4f76-a4ba-25f6cb6ae7f1	6811811116	1	260817	\N	2026-11-11 17:37:37+07	2026-11-14 16:41:24.697+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:24.696734+07	fingerprint	\N	\N	\N	\N	\N	\N
f51e108a-572c-4c89-a0be-625fbd56a49f	6811811116	1	2611022	\N	2026-11-11 17:44:31+07	2026-11-14 16:41:24.907+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:24.906977+07	fingerprint	\N	\N	\N	\N	\N	\N
f4e2985c-f3a8-4ef4-a786-81aff6c80abc	6811811116	1	26090201	\N	2026-11-11 18:00:34+07	2026-11-14 16:41:25.137+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:25.136817+07	fingerprint	\N	\N	\N	\N	\N	\N
f4521509-d000-41f7-a174-11aa0cb3547d	6811811116	1	506001	\N	2026-10-31 07:49:51+07	2026-11-02 14:18:48.688+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:48.688641+07	fingerprint	\N	\N	\N	\N	\N	\N
b0ecb03c-e05b-49bb-a4a1-e8e4820b0e12	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-10 07:34:00+07	2026-11-11 09:13:39.337+07	2026-11-10	morning_in	t	\N	\N	\N	\N	2026-11-11 09:13:39.337391+07	fingerprint	\N	\N	\N	\N	\N	\N
33d2fc35-f7d2-4710-86be-596d1491547d	6811811116	1	506001	\N	2026-10-31 12:45:55+07	2026-11-02 14:18:49.717+07	2026-10-31	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:49.717206+07	fingerprint	\N	\N	\N	\N	\N	\N
6e038d8b-8090-4f04-b3d9-85621999d2b6	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-10 07:13:38+07	2026-11-11 09:13:29.63+07	2026-11-10	morning_in	t	\N	\N	\N	\N	2026-11-11 09:13:29.630477+07	fingerprint	\N	\N	\N	\N	\N	\N
7099899d-fc1f-4062-9744-cb1ed17cf8dc	6811811116	1	2610281	\N	2026-11-02 07:43:06+07	2026-11-02 14:18:54.487+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:54.487233+07	fingerprint	\N	\N	\N	\N	\N	\N
416bf91b-b114-4d83-b8ac-dc00a6ed3890	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-10 07:31:52+07	2026-11-11 09:13:38.213+07	2026-11-10	morning_in	t	\N	\N	\N	\N	2026-11-11 09:13:38.213546+07	fingerprint	\N	\N	\N	\N	\N	\N
00f42cd2-dc58-4a7b-8d8f-a91f57539793	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-10 07:10:59+07	2026-11-11 09:13:26.776+07	2026-11-10	morning_in	t	\N	\N	\N	\N	2026-11-11 09:13:26.776341+07	fingerprint	\N	\N	\N	\N	\N	\N
5597673e-9dcb-44f3-af2b-7ae66be9b076	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-11 12:07:03+07	2026-11-14 16:41:20.667+07	2026-11-11	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:41:20.666844+07	fingerprint	\N	\N	\N	\N	\N	\N
b2dba245-6d1f-4b20-854c-a4185813e444	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-11 13:04:09+07	2026-11-14 16:41:23.637+07	2026-11-11	afternoon_in	t	\N	\N	4	\N	2026-11-14 16:41:23.636851+07	fingerprint	\N	\N	\N	\N	\N	\N
45d7b6dc-4747-4516-886b-a0be370b30eb	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-11 18:11:42+07	2026-11-14 16:41:25.881+07	2026-11-11	leave	t	\N	\N	\N	\N	2026-11-14 16:41:25.880216+07	fingerprint	\N	\N	\N	\N	71	\N
4067bd8f-b020-438a-a46c-57e2ffa0187c	6811811116	1	2609261	\N	2026-10-31 06:59:37+07	2026-11-02 14:18:46.837+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:46.837064+07	fingerprint	\N	\N	\N	\N	\N	\N
b5b2238d-0d06-4e37-9c9b-34d6e2b21c76	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-11 18:11:52+07	2026-11-14 16:41:26.097+07	2026-11-11	leave	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:26.096593+07	fingerprint	\N	\N	\N	\N	71	\N
9a02c2f9-df65-4ef4-87fb-51f8dc43a461	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-11 18:13:52+07	2026-11-14 16:41:26.327+07	2026-11-11	leave	t	\N	\N	\N	\N	2026-11-14 16:41:26.326762+07	fingerprint	\N	\N	\N	\N	73	\N
050ff9c7-d607-4116-aef7-d2a32bcaa8ed	6811811116	1	2611101	\N	2026-11-11 18:17:35+07	2026-11-14 16:41:26.547+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:26.546686+07	fingerprint	\N	\N	\N	\N	\N	\N
6a53102c-084d-47a3-b641-6a0bfd9ad992	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-11 18:19:41+07	2026-11-14 16:41:26.758+07	2026-11-11	leave	t	\N	\N	\N	\N	2026-11-14 16:41:26.75725+07	fingerprint	\N	\N	\N	\N	79	\N
dd67b024-28bc-450a-a7a3-34ce2b1d08d5	6811811116	1	260817	\N	2026-10-31 07:49:29+07	2026-11-02 14:18:48.476+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:48.476575+07	fingerprint	\N	\N	\N	\N	\N	\N
1d5c357d-cd07-42ad-9011-d4ae8f09fe9d	6811811116	1	2611022	\N	2026-11-07 12:00:55+07	2026-11-07 12:01:04.712+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-07 12:01:04.708708+07	fingerprint	\N	\N	\N	\N	\N	\N
773d2f4d-4794-453e-9007-d3aa143136f8	6811811116	1	26090201	\N	2026-11-07 17:41:34+07	2026-11-09 07:22:58.728+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:58.724259+07	fingerprint	\N	\N	\N	\N	\N	\N
d451cf63-b545-478a-86e9-eae4c06cc7b0	6811811116	1	2610171	\N	2026-11-07 17:52:36+07	2026-11-09 07:22:58.935+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:58.934879+07	fingerprint	\N	\N	\N	\N	\N	\N
5ddec814-55dd-4647-bba7-f51e37fc9bdc	6811811116	1	2611021	\N	2026-11-07 17:55:45+07	2026-11-09 07:22:59.144+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:22:59.144053+07	fingerprint	\N	\N	\N	\N	\N	\N
a126d3a5-c767-4f17-86b8-87479965dd56	6811811116	1	506001	\N	2026-11-12 07:49:48+07	2026-11-14 16:41:30.407+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:30.406751+07	fingerprint	\N	\N	\N	\N	\N	\N
382b84e5-ef4d-46a4-888e-7cee1ca88273	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-12 07:48:04+07	2026-11-14 16:41:29.977+07	2026-11-12	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:29.976528+07	fingerprint	\N	\N	\N	\N	\N	\N
395f4e28-83c9-4b5d-85bd-078d041de0c6	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-05 12:06:55.062+07	2026-11-05 12:06:55.068+07	2026-11-05	lunch_out	t	\N	\N	\N	\N	2026-11-05 12:06:55.06213+07	app	21f4d178-c0e2-483f-b900-2fc3e3ec2f0d	37.4219983	-122.084	5	\N	\N
07581b35-45b8-465e-9f3d-0980b71e5369	6811811116	1	2611022	\N	2026-11-12 07:51:18+07	2026-11-14 16:41:30.627+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:30.626522+07	fingerprint	\N	\N	\N	\N	\N	\N
6323aa82-716a-4c5c-92f5-8d0521f652d2	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-12 07:12:21+07	2026-11-14 16:41:28.267+07	2026-11-12	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:28.266419+07	fingerprint	\N	\N	\N	\N	\N	\N
a37e2578-fb5d-4b13-9726-eae5baf11159	6811811116	1	2610171	\N	2026-11-09 07:21:06+07	2026-11-09 07:23:05.202+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:23:05.201765+07	fingerprint	\N	\N	\N	\N	\N	\N
5342a4fb-4bcb-4e11-8649-b9f84a91ad64	6811811116	1	26061601	\N	2026-10-26 18:18:19+07	2026-10-27 07:13:15.87+07	2026-10-26	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-27 07:13:15.86883+07	fingerprint	\N	\N	\N	\N	78	\N
156532cd-3a0d-4129-9823-c1099d9f8cf1	6811811116	1	2610281	\N	2026-11-12 07:57:23+07	2026-11-14 16:41:31.844+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:31.842605+07	fingerprint	\N	\N	\N	\N	\N	\N
3df9c52f-7f3e-4bff-a4f7-5fa4c2b5f12d	6811811116	1	2611091	\N	2026-11-12 07:35:01+07	2026-11-14 16:41:28.707+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:28.70672+07	fingerprint	\N	\N	\N	\N	\N	\N
22684ea0-c115-42d8-b3f3-aa8a1e2c4eb8	6811811116	1	2511033	\N	2026-11-02 13:34:58+07	2026-11-02 14:18:58.857+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:18:58.856903+07	fingerprint	\N	\N	\N	\N	\N	\N
1f7e8bac-f785-4351-9e95-232cd70624b3	6811811116	1	2611101	\N	2026-11-12 07:36:46+07	2026-11-14 16:41:28.917+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:28.916763+07	fingerprint	\N	\N	\N	\N	\N	\N
00f85748-aded-4fd9-8227-04dd7effcf78	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-09 06:51:22+07	2026-11-09 07:22:59.364+07	2026-11-09	morning_in	t	\N	\N	\N	\N	2026-11-09 07:22:59.364155+07	fingerprint	\N	\N	\N	\N	\N	\N
16114fb2-2be3-4f2b-81aa-1a7db58de320	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-09 08:55:29.988+07	2026-11-09 08:55:29.989+07	2026-11-09	morning_in	t	\N	\N	55	\N	2026-11-09 08:55:29.988569+07	app	7ee1582b-194a-4989-b963-5cded402a539	7.9258161	98.3954878	14.732000350952148	\N	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-09/286e2b6a-dd76-40a7-ab96-adb2d62783cb.jpg
696c9218-508e-4bac-899d-8bbe106c752f	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-09 07:17:48+07	2026-11-09 07:22:59.566+07	2026-11-09	morning_in	t	\N	\N	\N	\N	2026-11-09 07:22:59.56583+07	fingerprint	\N	\N	\N	\N	\N	\N
6f519a94-6225-4a4b-8809-0f8a6300f246	6811811116	1	2611101	\N	2026-11-10 09:25:04+07	2026-11-11 09:14:05.4+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:05.399787+07	fingerprint	\N	\N	\N	\N	\N	\N
24126098-f915-459c-9762-49e8e21ed11e	6811811116	1	2610281	\N	2026-11-11 18:24:44+07	2026-11-14 16:41:26.987+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:26.986828+07	fingerprint	\N	\N	\N	\N	\N	\N
80150557-bf6b-45d7-98a4-b3be241f7496	6811811116	1	2610171	\N	2026-11-11 18:25:27+07	2026-11-14 16:41:27.198+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:27.197281+07	fingerprint	\N	\N	\N	\N	\N	\N
0f4af670-cc2e-4831-b85e-dc13822b7704	6811811116	1	2610171	\N	2026-11-12 07:37:07+07	2026-11-14 16:41:29.138+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:29.136568+07	fingerprint	\N	\N	\N	\N	\N	\N
36491fb7-eb02-4472-8e5c-4852f74abc6d	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-11 18:55:10+07	2026-11-14 16:41:27.407+07	2026-11-11	leave	t	\N	\N	\N	\N	2026-11-14 16:41:27.406897+07	fingerprint	\N	\N	\N	\N	115	\N
9dab6e87-7be6-473f-8d00-5ef8ff212e56	6811811116	1	506001	\N	2026-11-11 19:07:54+07	2026-11-14 16:41:27.627+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:27.627105+07	fingerprint	\N	\N	\N	\N	\N	\N
31e5b451-290d-49a5-b623-4774a54e79c7	6811811116	1	506001	\N	2026-11-12 10:16:32+07	2026-11-14 16:41:33.227+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:33.226776+07	fingerprint	\N	\N	\N	\N	\N	\N
fc31a15d-bf55-4387-92fa-f8e93006eda9	6811811116	1	2611022	\N	2026-11-12 10:17:27+07	2026-11-14 16:41:33.437+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:33.436598+07	fingerprint	\N	\N	\N	\N	\N	\N
13c48eaa-b938-4add-8b38-82a5e50f6020	6811811116	1	2611021	\N	2026-11-12 07:43:00+07	2026-11-14 16:41:29.567+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:29.566684+07	fingerprint	\N	\N	\N	\N	\N	\N
23ecd3a9-4ed5-4af8-a022-7e07fe0ca554	6811811116	1	26090201	\N	2026-11-12 07:46:02+07	2026-11-14 16:41:29.777+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:29.776534+07	fingerprint	\N	\N	\N	\N	\N	\N
1e0c620a-ff1b-4f1a-bc55-db84fd4af84f	6811811116	1	260817	\N	2026-11-12 10:20:00+07	2026-11-14 16:41:33.647+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:33.646775+07	fingerprint	\N	\N	\N	\N	\N	\N
4c47e4a4-48c5-4b5c-8e8a-acb1c2326d5e	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-12 07:42:50+07	2026-11-14 16:41:29.357+07	2026-11-12	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:29.356778+07	fingerprint	\N	\N	\N	\N	\N	\N
9fbce549-4d6b-4e1d-a025-35cc89802da1	6811811116	1	260817	\N	2026-11-12 07:49:27+07	2026-11-14 16:41:30.198+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:30.197444+07	fingerprint	\N	\N	\N	\N	\N	\N
9ec5f38d-75bc-48f5-b91f-9130f0996e36	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-12 07:09:50+07	2026-11-14 16:41:28.057+07	2026-11-12	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:28.056655+07	fingerprint	\N	\N	\N	\N	\N	\N
a39905c3-0791-4f63-93f2-dede05998269	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-12 07:34:39+07	2026-11-14 16:41:28.497+07	2026-11-12	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:28.496625+07	fingerprint	\N	\N	\N	\N	\N	\N
22809850-e36f-4e64-899f-f4c6e616adc8	6811811116	1	2611022	\N	2026-11-12 10:02:17+07	2026-11-14 16:41:32.277+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:32.276792+07	fingerprint	\N	\N	\N	\N	\N	\N
cec2d3a8-8e65-4b1a-92f5-a740272be8df	6811811116	1	2611021	\N	2026-11-12 10:02:24+07	2026-11-14 16:41:32.487+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:32.486598+07	fingerprint	\N	\N	\N	\N	\N	\N
da8d726b-32f5-4eab-9747-a2c5c20b0f16	6811811116	1	260817	\N	2026-11-12 10:02:28+07	2026-11-14 16:41:33.013+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:33.01287+07	fingerprint	\N	\N	\N	\N	\N	\N
b59982da-86ab-4565-b624-b95e8f2e6bcb	6811811116	1	2611021	\N	2026-11-12 10:20:08+07	2026-11-14 16:41:33.868+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:33.866578+07	fingerprint	\N	\N	\N	\N	\N	\N
aeea852c-fa83-4ddb-8802-e6c20d67de40	6811811116	1	2609261	\N	2026-11-02 18:12:31+07	2026-11-02 18:21:19.619+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:21:19.618761+07	fingerprint	\N	\N	\N	\N	72	\N
e0ce563a-058f-44a5-9ca9-f15f93d6d81a	6811811116	1	26090201	\N	2026-11-02 13:20:29+07	2026-11-02 14:18:58.017+07	2026-11-02	afternoon_in	t	\N	\N	20	\N	2026-11-02 14:18:58.01692+07	fingerprint	\N	\N	\N	\N	\N	\N
8a6e1193-1792-4a50-b3a0-6ad60c6ffe3f	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-12 07:08:52+07	2026-11-14 16:41:27.838+07	2026-11-12	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:27.836725+07	fingerprint	\N	\N	\N	\N	\N	\N
805aec63-000e-4d57-9e4c-521f4edaa8e7	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 12:33:17+07	2026-11-02 14:18:56.757+07	2026-11-02	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:56.756986+07	fingerprint	\N	\N	\N	\N	\N	\N
3e0f42ab-0d3e-45c1-a867-fbec0ec7d3f5	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 13:20:36+07	2026-11-02 14:18:58.237+07	2026-11-02	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:58.236868+07	fingerprint	\N	\N	\N	\N	\N	\N
1274a645-cabd-4bcd-857e-57b8e46b993b	6811811116	1	506001	\N	2026-11-02 13:20:15+07	2026-11-02 14:18:57.807+07	2026-11-02	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:57.807493+07	fingerprint	\N	\N	\N	\N	\N	\N
8d90f20f-5f3e-4919-8ba9-8f72bb1cbc60	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:18:31+07	2026-11-02 14:18:59.287+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:18:59.28696+07	fingerprint	\N	\N	\N	\N	\N	\N
25bfee22-c37a-40b5-88f9-6f8a9a330adf	6811811116	1	260817	\N	2026-11-02 13:26:48+07	2026-11-02 14:18:58.436+07	2026-11-02	afternoon_in	t	\N	\N	26	\N	2026-11-02 14:18:58.436861+07	fingerprint	\N	\N	\N	\N	\N	\N
60ddf3bb-732d-4427-8076-598a87235b21	6811811116	1	2611021	\N	2026-11-02 13:27:01+07	2026-11-02 14:18:58.647+07	2026-11-02	afternoon_in	t	\N	\N	27	\N	2026-11-02 14:18:58.647556+07	fingerprint	\N	\N	\N	\N	\N	\N
6e681cd5-c3f7-4f30-9964-02b235b7d846	6811811116	1	2611021	\N	2026-11-07 12:01:10+07	2026-11-07 12:01:19.377+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-07 12:01:19.374191+07	fingerprint	\N	\N	\N	\N	\N	\N
8b5e1f7c-f0f4-4848-a586-ca57ad63c5a9	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-10 12:59:03+07	2026-11-11 09:14:55.675+07	2026-11-10	afternoon_in	t	\N	\N	\N	\N	2026-11-11 09:14:55.674671+07	fingerprint	\N	\N	\N	\N	\N	\N
26a23e45-c39d-4cea-8afc-27d76ecad7a9	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-10 12:08:19+07	2026-11-11 09:14:27.042+07	2026-11-10	lunch_out	t	\N	\N	\N	\N	2026-11-11 09:14:27.038536+07	fingerprint	\N	\N	\N	\N	\N	\N
b49da44d-5040-4df7-96cd-9beddd38f0f5	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-10 12:26:50+07	2026-11-11 09:14:46.055+07	2026-11-10	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-11 09:14:46.055156+07	fingerprint	\N	\N	\N	\N	\N	\N
65ebe694-c38c-4cb2-9e98-c36bb38e7cdf	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-12 10:00:29+07	2026-11-14 16:41:32.047+07	2026-11-12	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:32.046661+07	fingerprint	\N	\N	\N	\N	\N	\N
67ad1770-cb02-4438-9344-f12e33f02883	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-12 10:20:14+07	2026-11-14 16:41:34.087+07	2026-11-12	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:34.086763+07	fingerprint	\N	\N	\N	\N	\N	\N
f85ee105-93a2-4cb8-8120-114b08d8f679	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-09 17:39:37.145+07	2026-11-09 17:39:37.146+07	2026-11-09	leave	t	\N	\N	\N	\N	2026-11-09 17:39:37.145753+07	app	d4c4a2c5-ce03-4341-986e-c85fa971ae4c	7.9257809	98.395448	13.07800006866455	39	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-09/d8a490fb-b829-4de4-9416-f879bd5e8e21.jpg
17bd8fc2-f2fb-4349-9481-4879a8fe4901	6811811116	1	506001	\N	2026-11-12 10:33:55+07	2026-11-14 16:41:34.297+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:34.296622+07	fingerprint	\N	\N	\N	\N	\N	\N
facb3444-2d9c-421e-9ccd-5091330f163c	6811811116	1	2611021	\N	2026-11-12 12:02:11+07	2026-11-14 16:41:34.816+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:34.816107+07	fingerprint	\N	\N	\N	\N	\N	\N
311e320e-0666-46d1-9fbf-d82591911279	6811811116	1	260817	\N	2026-11-12 12:03:11+07	2026-11-14 16:41:35.037+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:35.036738+07	fingerprint	\N	\N	\N	\N	\N	\N
864b4d5d-5e59-4814-9aec-4104907770d7	6811811116	1	506001	\N	2026-11-10 12:08:32+07	2026-11-11 09:14:36.118+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:36.118109+07	fingerprint	\N	\N	\N	\N	\N	\N
7718232c-82ad-441c-84cf-e9bce53f8bdf	6811811116	1	2611091	\N	2026-11-10 12:08:47+07	2026-11-11 09:14:37.341+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:37.340695+07	fingerprint	\N	\N	\N	\N	\N	\N
1e04cdc1-d6ab-4577-9823-cdd074b8f605	6811811116	1	260817	\N	2026-11-10 12:09:02+07	2026-11-11 09:14:37.848+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:37.847716+07	fingerprint	\N	\N	\N	\N	\N	\N
bcdeea66-6ea3-4e83-a3b4-27bb4ae8d8df	6811811116	1	2611021	\N	2026-11-10 12:09:05+07	2026-11-11 09:14:38.055+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:38.05488+07	fingerprint	\N	\N	\N	\N	\N	\N
44129c88-66bf-4e6a-a83e-94d97a77e984	6811811116	1	26090201	\N	2026-11-10 12:15:17+07	2026-11-11 09:14:39.578+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:39.57832+07	fingerprint	\N	\N	\N	\N	\N	\N
1f48bce5-d485-4454-8606-8adaa8bc3ee4	6811811116	1	2611022	\N	2026-11-10 12:15:26+07	2026-11-11 09:14:44.613+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:44.612717+07	fingerprint	\N	\N	\N	\N	\N	\N
49a8b795-8ee4-4eda-a733-f1b02cf7afb1	6811811116	1	506001	\N	2026-11-10 12:26:33+07	2026-11-11 09:14:44.835+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:44.834827+07	fingerprint	\N	\N	\N	\N	\N	\N
a2708a9f-3515-46a6-bc95-e1e8b86cdf13	6811811116	1	26090201	\N	2026-11-12 12:58:33+07	2026-11-14 16:41:37.607+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:37.606668+07	fingerprint	\N	\N	\N	\N	\N	\N
901384ca-7512-4ead-9220-8956aee4506f	6811811116	1	2611022	\N	2026-11-12 17:27:28+07	2026-11-14 16:41:39.537+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:39.536751+07	fingerprint	\N	\N	\N	\N	\N	\N
aebd1703-088a-4b66-afe4-8602b694413a	6811811116	1	260817	\N	2026-11-12 12:59:18+07	2026-11-14 16:41:37.817+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:37.816436+07	fingerprint	\N	\N	\N	\N	\N	\N
d2620023-9b03-4913-a631-04422f8588ff	6811811116	1	2611021	\N	2026-11-12 13:00:02+07	2026-11-14 16:41:38.037+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:38.036655+07	fingerprint	\N	\N	\N	\N	\N	\N
4cfeba33-2140-4635-ad2c-581eab03b103	6811811116	1	2611022	\N	2026-11-10 12:42:46+07	2026-11-11 09:14:46.566+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:46.565507+07	fingerprint	\N	\N	\N	\N	\N	\N
cc8f370c-b33a-4227-928f-268c935ed10a	6811811116	1	26090201	\N	2026-11-10 12:57:31+07	2026-11-11 09:14:47.383+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:47.38201+07	fingerprint	\N	\N	\N	\N	\N	\N
78913094-33da-4411-b09d-f9463021ba15	6811811116	1	2611091	\N	2026-11-10 12:58:07+07	2026-11-11 09:14:47.605+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:47.604863+07	fingerprint	\N	\N	\N	\N	\N	\N
469c861d-6160-4cce-92cc-7a96da7e6e38	6811811116	1	2611091	\N	2026-11-12 13:00:43+07	2026-11-14 16:41:38.247+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:38.246643+07	fingerprint	\N	\N	\N	\N	\N	\N
92da0a23-2929-4b6b-a40a-58c168ff189d	6811811116	1	260817	\N	2026-11-10 12:59:11+07	2026-11-11 09:14:58.306+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:14:58.306212+07	fingerprint	\N	\N	\N	\N	\N	\N
122093c2-4a68-4025-9d99-8f21e1e85c30	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-10 12:08:25+07	2026-11-11 09:14:28.561+07	2026-11-10	lunch_out	t	\N	\N	\N	\N	2026-11-11 09:14:28.560341+07	fingerprint	\N	\N	\N	\N	\N	\N
a2c86207-be26-4438-a075-8f6ac086d522	6811811116	1	2611021	\N	2026-11-12 17:28:20+07	2026-11-14 16:41:39.747+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:39.746523+07	fingerprint	\N	\N	\N	\N	\N	\N
5cc450b3-3172-416d-91e5-697c169438b1	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-12 12:09:59+07	2026-11-14 16:41:35.467+07	2026-11-12	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:41:35.466659+07	fingerprint	\N	\N	\N	\N	\N	\N
ee896b0e-20a2-4b5e-bae8-2ec2f6a2c073	6811811116	1	506001	\N	2026-11-12 12:10:10+07	2026-11-14 16:41:35.998+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:35.997257+07	fingerprint	\N	\N	\N	\N	\N	\N
675aa763-2675-4fc2-aa9b-29513ba98b22	6811811116	1	26090201	\N	2026-11-12 12:11:30+07	2026-11-14 16:41:36.207+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:36.206954+07	fingerprint	\N	\N	\N	\N	\N	\N
849924e8-61b7-4fed-9f71-58f4eaa0bab4	6811811116	1	26090201	\N	2026-10-27 17:42:53+07	2026-10-27 18:42:39.094+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:39.091533+07	fingerprint	\N	\N	\N	\N	42	\N
ba42dde5-183b-4988-bb98-10d594eaf1d8	6811811116	1	2611022	\N	2026-11-12 12:14:26+07	2026-11-14 16:41:36.427+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:36.426593+07	fingerprint	\N	\N	\N	\N	\N	\N
a442c6a6-af4d-4cda-b90f-71fa4115299d	6811811116	1	2611091	\N	2026-11-12 12:19:58+07	2026-11-14 16:41:36.952+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:36.951351+07	fingerprint	\N	\N	\N	\N	\N	\N
eebb7944-098f-4d2f-b526-70d649d86c9b	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-12 12:26:03+07	2026-11-14 16:41:37.177+07	2026-11-12	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:37.176563+07	fingerprint	\N	\N	\N	\N	\N	\N
5d7c714e-e8f6-49b2-bf90-f0bee0b265cf	6811811116	1	506001	\N	2026-11-12 13:02:18+07	2026-11-14 16:41:38.677+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:38.676523+07	fingerprint	\N	\N	\N	\N	\N	\N
e4b09313-dca3-4b10-a55d-2efdfe47f4d7	6811811116	1	2611022	\N	2026-11-12 12:57:11+07	2026-11-14 16:41:37.398+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:37.397267+07	fingerprint	\N	\N	\N	\N	\N	\N
ff9ca2e9-9faa-422c-881f-84a8e8febc89	6811811116	1	2511033	\N	2026-10-28 17:05:03+07	2026-11-02 14:18:27.787+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:27.787499+07	fingerprint	\N	\N	\N	\N	5	\N
0afb51be-fd36-4e48-8502-6b4e7fd8594b	6811811116	1	2611022	\N	2026-11-12 15:02:15+07	2026-11-14 16:41:38.897+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:38.896487+07	fingerprint	\N	\N	\N	\N	\N	\N
2074c540-e665-45c4-8e62-9fb31d4e4618	6811811116	1	606001	\N	2026-10-28 17:15:32+07	2026-11-02 14:18:27.987+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:27.98764+07	fingerprint	\N	\N	\N	\N	15	\N
8c697a5e-f8a1-4cc5-9148-8c8a207b13bb	6811811116	1	2611022	\N	2026-11-12 15:12:43+07	2026-11-14 16:41:39.107+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:39.106871+07	fingerprint	\N	\N	\N	\N	\N	\N
df0a5d1d-bb95-432e-bc5b-5a5922eb85bc	6811811116	1	260817	\N	2026-11-12 17:26:57+07	2026-11-14 16:41:39.326+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:39.326226+07	fingerprint	\N	\N	\N	\N	\N	\N
e47f276d-e755-459b-8390-2f4367a0f8fd	6811811116	1	2611091	\N	2026-11-12 17:32:22+07	2026-11-14 16:41:39.957+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:39.956639+07	fingerprint	\N	\N	\N	\N	\N	\N
e4e8f39b-55e2-4cb7-a9b1-5b746b1059d5	6811811116	1	506001	\N	2026-11-12 17:53:40+07	2026-11-14 16:41:40.167+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:40.166325+07	fingerprint	\N	\N	\N	\N	\N	\N
c5ab3bd3-7b08-44de-8771-5a03f271355a	6811811116	1	26090201	\N	2026-11-12 18:08:03+07	2026-11-14 16:41:40.377+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:40.376455+07	fingerprint	\N	\N	\N	\N	\N	\N
720ccafc-4b0a-43dc-a28d-a71556fa69ac	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-12 12:09:44+07	2026-11-14 16:41:35.247+07	2026-11-12	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:41:35.246555+07	fingerprint	\N	\N	\N	\N	\N	\N
61c3f772-37f5-4e83-b892-65d1ff2c5c3c	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-12 18:32:56+07	2026-11-14 16:41:40.587+07	2026-11-12	leave	t	\N	\N	\N	\N	2026-11-14 16:41:40.586589+07	fingerprint	\N	\N	\N	\N	92	\N
fa965eaa-3d7e-4000-ae23-689274c6dc90	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-12 13:02:12+07	2026-11-14 16:41:38.457+07	2026-11-12	afternoon_in	t	\N	\N	2	\N	2026-11-14 16:41:38.45646+07	fingerprint	\N	\N	\N	\N	\N	\N
5c7df901-e840-41f8-b411-9b2ecd49fc8c	6811811116	1	260817	\N	2026-10-28 17:04:30+07	2026-11-02 14:18:27.377+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:27.377641+07	fingerprint	\N	\N	\N	\N	4	\N
d5a5c5dc-fd09-47b1-aa0e-ad0ff61de3ef	6811811116	1	26061601	\N	2026-10-28 17:33:32+07	2026-11-02 14:18:28.188+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:28.18747+07	fingerprint	\N	\N	\N	\N	33	\N
230eb2cb-7a7d-45fe-b746-7657a8955d27	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-28 17:04:44+07	2026-11-02 14:18:27.588+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:27.587677+07	fingerprint	\N	\N	\N	\N	4	\N
dfda5477-deba-44ec-a51d-90016fea82d5	6811811116	1	26090201	\N	2026-11-07 12:04:55+07	2026-11-07 12:05:04.574+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-07 12:05:04.570214+07	fingerprint	\N	\N	\N	\N	\N	\N
192df67d-ccf6-44de-a98e-d2a886ed2e8d	6811811116	1	506001	\N	2026-11-13 07:49:32+07	2026-11-14 16:41:44.277+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:44.276348+07	fingerprint	\N	\N	\N	\N	\N	\N
eff1664a-8efb-43ce-a9b8-6335a8385806	6811811116	1	2611021	\N	2026-11-13 10:01:27+07	2026-11-14 16:41:46.517+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:46.516444+07	fingerprint	\N	\N	\N	\N	\N	\N
ac662caf-dd17-46cf-a9a1-f9764897ecf3	6811811116	1	506001	\N	2026-11-07 12:05:05+07	2026-11-07 12:05:14.981+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-07 12:05:14.980484+07	fingerprint	\N	\N	\N	\N	\N	\N
6133192c-d985-479f-b074-d65e6461d905	6811811116	1	2611101	\N	2026-11-13 03:24:02+07	2026-11-14 16:41:41.907+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:41.906324+07	fingerprint	\N	\N	\N	\N	\N	\N
880dfc0f-5a01-4a5a-80fa-6d93d90953d5	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-07 12:05:00+07	2026-11-07 12:05:09.39+07	2026-11-07	lunch_out	t	\N	\N	\N	\N	2026-11-07 12:05:09.389946+07	fingerprint	\N	\N	\N	\N	\N	\N
8c71b967-20dc-4a75-b281-71f27fe7d1c4	6811811116	1	2610171	\N	2026-11-13 03:25:50+07	2026-11-14 16:41:42.117+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:42.116586+07	fingerprint	\N	\N	\N	\N	\N	\N
6a03cadb-499b-4d42-9725-d62d6ac86930	6811811116	1	26090201	\N	2026-11-13 07:49:45+07	2026-11-14 16:41:44.487+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:44.486584+07	fingerprint	\N	\N	\N	\N	\N	\N
40a04a81-4079-4549-b270-5ffd95e06f25	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-13 07:40:14+07	2026-11-14 16:41:43.197+07	2026-11-13	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:43.197167+07	fingerprint	\N	\N	\N	\N	\N	\N
fa28dbe6-e44f-4aef-a521-49e4de05c81d	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-09 07:38:05+07	2026-11-09 07:38:18.629+07	2026-11-09	morning_in	t	\N	\N	\N	\N	2026-11-09 07:38:18.621747+07	fingerprint	\N	\N	\N	\N	\N	\N
90b018d0-8645-4dd8-b8c4-bd36c0a685dc	6811811116	1	2611021	\N	2026-11-10 13:00:59+07	2026-11-11 09:15:33.56+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:33.556813+07	fingerprint	\N	\N	\N	\N	\N	\N
d0ad65a0-cc5e-4c45-9c5e-3d3592d8fddf	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-10 17:15:40+07	2026-11-11 09:15:36.801+07	2026-11-10	leave	t	\N	\N	\N	\N	2026-11-11 09:15:36.801179+07	fingerprint	\N	\N	\N	\N	15	\N
0643e91b-4b2d-4a59-99b1-ce9e010a4e1f	6811811116	1	2611091	\N	2026-11-10 17:15:54+07	2026-11-11 09:15:38.025+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:38.025398+07	fingerprint	\N	\N	\N	\N	\N	\N
081ff895-9066-4b1d-a9be-c35b62f146ee	6811811116	1	2611021	\N	2026-11-13 07:51:17+07	2026-11-14 16:41:44.697+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:44.696237+07	fingerprint	\N	\N	\N	\N	\N	\N
981da70c-66b5-408f-b1e4-ee7407e91b5b	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-10 17:12:52.612+07	2026-11-10 17:12:52.615+07	2026-11-10	leave	t	\N	\N	\N	\N	2026-11-10 17:12:52.612159+07	app	865385bb-93e1-46ec-917b-93152e649669	7.9257735	98.3953866	11.479999542236328	12	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-10/d751ffaf-831e-481a-bf90-6d475e93d5e7.jpg
18fbbaaa-91d4-4407-83b4-218f2a3b89d7	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-10 17:16:17+07	2026-11-11 09:15:47.563+07	2026-11-10	leave	f	duplicate_in_window	\N	\N	\N	2026-11-11 09:15:47.563607+07	fingerprint	\N	\N	\N	\N	16	\N
d0e3b162-c847-4630-8b91-69b152a6630f	6811811116	1	2611021	\N	2026-11-10 17:16:25+07	2026-11-11 09:15:49.697+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:49.69696+07	fingerprint	\N	\N	\N	\N	\N	\N
4bdd658d-0a17-45a3-aaa9-0e1c81eeff90	6811811116	1	2611022	\N	2026-11-10 17:16:40+07	2026-11-11 09:15:50.203+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:50.203542+07	fingerprint	\N	\N	\N	\N	\N	\N
19383a88-76af-4b61-b2b4-8465dc110b29	6811811116	1	260817	\N	2026-11-10 17:23:46+07	2026-11-11 09:15:55.921+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:55.921148+07	fingerprint	\N	\N	\N	\N	\N	\N
4a0beeb1-1c4b-4ca6-a1b2-ce48f9eda9e9	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-10 17:55:38+07	2026-11-11 09:15:56.453+07	2026-11-10	leave	t	\N	\N	\N	\N	2026-11-11 09:15:56.453376+07	fingerprint	\N	\N	\N	\N	55	\N
6d97a435-4f01-4f91-ac29-7968c557ecf9	6811811116	1	26090201	\N	2026-11-10 18:16:45+07	2026-11-11 09:15:56.663+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:56.663116+07	fingerprint	\N	\N	\N	\N	\N	\N
147617ec-3cce-4e40-b713-d406fb9215d3	6811811116	1	506001	\N	2026-11-10 18:17:07+07	2026-11-11 09:15:56.863+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:56.863234+07	fingerprint	\N	\N	\N	\N	\N	\N
dc583673-2a11-489d-9072-bad5360bd219	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-10 18:35:31+07	2026-11-11 09:15:57.365+07	2026-11-10	leave	t	\N	\N	\N	\N	2026-11-11 09:15:57.36474+07	fingerprint	\N	\N	\N	\N	95	\N
25b4a9fd-da01-4002-a841-f30035a08b54	6811811116	1	2610281	\N	2026-11-10 18:35:37+07	2026-11-11 09:15:57.883+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:15:57.883157+07	fingerprint	\N	\N	\N	\N	\N	\N
eae16926-42f7-4ab6-84d1-07d6a1137606	6811811116	1	2610171	\N	2026-11-13 07:52:14+07	2026-11-14 16:41:45.217+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:45.216637+07	fingerprint	\N	\N	\N	\N	\N	\N
45cab558-bbff-4c29-88eb-556cfeeede1f	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-12 18:47:08+07	2026-11-14 16:41:40.807+07	2026-11-12	leave	t	\N	\N	\N	\N	2026-11-14 16:41:40.806857+07	fingerprint	\N	\N	\N	\N	107	\N
231edcae-fde6-4749-a3fe-309b8e69d172	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-13 03:23:58+07	2026-11-14 16:41:41.687+07	2026-11-13	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:41.686523+07	fingerprint	\N	\N	\N	\N	\N	\N
38900607-21d0-4d9e-8516-5e336ff9bc4f	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-12 18:52:20+07	2026-11-14 16:41:41.037+07	2026-11-12	leave	t	\N	\N	\N	\N	2026-11-14 16:41:41.03661+07	fingerprint	\N	\N	\N	\N	112	\N
5531c63f-c527-4628-a538-9e83b3e71289	6811811116	1	2610281	\N	2026-11-12 18:53:59+07	2026-11-14 16:41:41.247+07	2026-11-12	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:41.246472+07	fingerprint	\N	\N	\N	\N	\N	\N
6fd3e420-ab8b-4bbb-bdc1-6627546ee263	6811811116	1	2611091	\N	2026-11-13 07:37:04+07	2026-11-14 16:41:42.987+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:42.986363+07	fingerprint	\N	\N	\N	\N	\N	\N
c8edfc34-3e48-4ed5-947d-b0a4d4bdf2d5	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-12 21:28:44+07	2026-11-14 16:41:41.467+07	2026-11-12	leave	t	\N	\N	\N	\N	2026-11-14 16:41:41.466477+07	fingerprint	\N	\N	\N	\N	268	\N
58ae6bc6-f8ca-4daa-81ed-10614fccfbe5	6811811116	1	506001	\N	2026-11-13 10:18:59+07	2026-11-14 16:41:47.166+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:47.166174+07	fingerprint	\N	\N	\N	\N	\N	\N
30822b4f-27af-424f-87bb-556d73442ab6	6811811116	1	2610281	\N	2026-11-13 07:40:51+07	2026-11-14 16:41:43.417+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:43.41643+07	fingerprint	\N	\N	\N	\N	\N	\N
906be95c-b7fa-4d23-8287-c8907cbacd4f	6811811116	1	2611101	\N	2026-11-13 07:44:39+07	2026-11-14 16:41:43.638+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:43.636439+07	fingerprint	\N	\N	\N	\N	\N	\N
00c1c0e0-c76c-43b7-a417-300b92b61e87	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-13 07:35:22+07	2026-11-14 16:41:42.757+07	2026-11-13	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:42.756447+07	fingerprint	\N	\N	\N	\N	\N	\N
a8543133-1ec0-4804-8241-7f514fa56753	6811811116	1	2611021	\N	2026-11-03 07:44:36+07	2026-11-07 11:05:17.703+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:17.701799+07	fingerprint	\N	\N	\N	\N	\N	\N
54b62201-458c-4fd3-9a0a-d869540b31e2	6811811116	1	260817	\N	2026-11-13 07:47:45+07	2026-11-14 16:41:44.067+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:44.066444+07	fingerprint	\N	\N	\N	\N	\N	\N
69cc59a2-cfae-4c6f-b53c-141850c7ae0f	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-13 07:05:08+07	2026-11-14 16:41:42.338+07	2026-11-13	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:42.336581+07	fingerprint	\N	\N	\N	\N	\N	\N
a3fbcac5-62b5-44c6-82c5-fb73bb2cd78e	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-13 10:18:44+07	2026-11-14 16:41:46.737+07	2026-11-13	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:46.736324+07	fingerprint	\N	\N	\N	\N	\N	\N
d3a598d0-1e77-43f8-a66d-afceb2ff4de1	6811811116	1	2611022	\N	2026-11-13 08:42:57+07	2026-11-14 16:41:45.667+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:45.666466+07	fingerprint	\N	\N	\N	\N	\N	\N
0de1bd85-9c3b-425f-bc0c-b24a5f8b66ce	6811811116	1	2611022	\N	2026-11-13 10:00:17+07	2026-11-14 16:41:45.887+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:45.886394+07	fingerprint	\N	\N	\N	\N	\N	\N
3fea4f47-06e8-4161-9eb4-fc5cd5039840	6811811116	1	260817	\N	2026-11-13 10:00:27+07	2026-11-14 16:41:46.307+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:46.306482+07	fingerprint	\N	\N	\N	\N	\N	\N
3d84a34d-fd8a-40bc-8b81-76dca2e1cc0f	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-13 08:24:41+07	2026-11-14 16:41:45.437+07	2026-11-13	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:45.436397+07	fingerprint	\N	\N	\N	\N	\N	\N
72fc81c9-dc30-46b4-9f3f-bb6e24a0fa50	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-13 07:13:53+07	2026-11-14 16:41:42.547+07	2026-11-13	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:42.546415+07	fingerprint	\N	\N	\N	\N	\N	\N
ab11d3fc-0fa9-49c5-97cb-ac4416e30afe	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-13 10:00:20+07	2026-11-14 16:41:46.097+07	2026-11-13	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:46.096395+07	fingerprint	\N	\N	\N	\N	\N	\N
c1760798-3b32-4a06-9af4-8ae9b8104e90	6811811116	1	2611022	\N	2026-11-13 10:18:52+07	2026-11-14 16:41:46.957+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:46.956319+07	fingerprint	\N	\N	\N	\N	\N	\N
54141f79-4729-4ac2-b74d-fb4e974b38e7	6811811116	1	26090201	\N	2026-11-03 07:45:44+07	2026-11-07 11:05:17.921+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:17.920576+07	fingerprint	\N	\N	\N	\N	\N	\N
b60a9f16-0375-46f8-8831-36d74bff3e5d	6811811116	1	2611022	\N	2026-11-03 07:46:20+07	2026-11-07 11:05:18.132+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:18.131294+07	fingerprint	\N	\N	\N	\N	\N	\N
9b4078b1-3c7e-47ad-b59f-4c8073782abd	6811811116	1	260817	\N	2026-11-13 12:04:47+07	2026-11-14 16:41:48.267+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:48.266479+07	fingerprint	\N	\N	\N	\N	\N	\N
9f2fe483-a13c-4a8b-9191-3e7973ca4c25	6811811116	1	2611091	\N	2026-11-13 12:11:43+07	2026-11-14 16:41:48.476+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:48.476272+07	fingerprint	\N	\N	\N	\N	\N	\N
632189db-6eed-4b24-834e-2dc3a318e244	6811811116	1	2611021	\N	2026-11-13 12:16:47+07	2026-11-14 16:41:48.687+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:48.686366+07	fingerprint	\N	\N	\N	\N	\N	\N
4b02f4cc-319b-49b2-9b34-2b2162a621d4	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-07 12:05:25+07	2026-11-07 12:05:34.382+07	2026-11-07	lunch_out	t	\N	\N	\N	\N	2026-11-07 12:05:34.378608+07	fingerprint	\N	\N	\N	\N	\N	\N
0dff4e1b-3006-4e0e-a7dc-934a28a5a4ca	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-11 07:50:21+07	2026-11-11 09:16:57.059+07	2026-11-11	morning_in	t	\N	\N	\N	\N	2026-11-11 09:16:57.05871+07	fingerprint	\N	\N	\N	\N	\N	\N
60c81fce-164f-4dd3-9f10-76f99fdc4902	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-11 07:43:16+07	2026-11-11 09:16:53.254+07	2026-11-11	morning_in	t	\N	\N	\N	\N	2026-11-11 09:16:53.254379+07	fingerprint	\N	\N	\N	\N	\N	\N
269f02ef-3376-43b4-a925-0a2f5130740e	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-09 07:39:40+07	2026-11-09 07:39:54.861+07	2026-11-09	morning_in	t	\N	\N	\N	\N	2026-11-09 07:39:54.855513+07	fingerprint	\N	\N	\N	\N	\N	\N
9b802669-a8a7-4264-8760-989e9afd6ee8	6811811116	1	2610171	\N	2026-11-10 18:35:44+07	2026-11-11 09:16:43.081+07	2026-11-10	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:43.078021+07	fingerprint	\N	\N	\N	\N	\N	\N
79146dba-2660-4158-85de-9ba9ad00d00e	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-11 07:22:32+07	2026-11-11 09:16:47.072+07	2026-11-11	morning_in	t	\N	\N	\N	\N	2026-11-11 09:16:47.071434+07	fingerprint	\N	\N	\N	\N	\N	\N
1b6a666f-1681-4984-bb9a-74a9cd7d7fbd	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-10 18:36:56+07	2026-11-11 09:16:43.592+07	2026-11-10	leave	t	\N	\N	\N	\N	2026-11-11 09:16:43.592085+07	fingerprint	\N	\N	\N	\N	96	\N
8a616f73-8a11-4b39-99ae-c1993ae000b5	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-11 07:42:56+07	2026-11-11 09:16:49.522+07	2026-11-11	morning_in	t	\N	\N	\N	\N	2026-11-11 09:16:49.521896+07	fingerprint	\N	\N	\N	\N	\N	\N
a642f336-380e-4fad-9451-5b420956eb6c	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-10 18:45:15+07	2026-11-11 09:16:44.714+07	2026-11-10	leave	t	\N	\N	\N	\N	2026-11-11 09:16:44.714329+07	fingerprint	\N	\N	\N	\N	105	\N
fd16ea4a-5fd7-4071-926f-20f058e83f21	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-11 07:14:00+07	2026-11-11 09:16:44.932+07	2026-11-11	morning_in	t	\N	\N	\N	\N	2026-11-11 09:16:44.932052+07	fingerprint	\N	\N	\N	\N	\N	\N
82872e76-284d-4169-9147-64cc50fceb91	6811811116	1	2611022	\N	2026-11-13 13:17:14+07	2026-11-14 16:41:54.487+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:54.486227+07	fingerprint	\N	\N	\N	\N	\N	\N
ede23395-dc8b-4d16-9ed2-9eb58608432d	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-11 07:31:44+07	2026-11-11 09:16:48.294+07	2026-11-11	morning_in	t	\N	\N	\N	\N	2026-11-11 09:16:48.294086+07	fingerprint	\N	\N	\N	\N	\N	\N
0fe31a26-1c2e-4ca3-8156-25187577e14f	6811811116	1	2611022	\N	2026-11-13 15:01:23+07	2026-11-14 16:41:54.696+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:54.696118+07	fingerprint	\N	\N	\N	\N	\N	\N
77a2806f-a2cd-48ec-97f5-8f64cb6dde3d	6811811116	1	2611021	\N	2026-11-13 15:11:13+07	2026-11-14 16:41:54.906+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:54.906197+07	fingerprint	\N	\N	\N	\N	\N	\N
70c165a3-51ec-49e0-8f39-b792a8539a5e	6811811116	1	2610171	\N	2026-11-11 07:34:25+07	2026-11-11 09:16:49.115+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:49.114601+07	fingerprint	\N	\N	\N	\N	\N	\N
b360fa0b-2297-45e3-b5f0-79d8cd588275	6811811116	1	2611091	\N	2026-11-11 07:40:20+07	2026-11-11 09:16:49.322+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:49.321802+07	fingerprint	\N	\N	\N	\N	\N	\N
ce60cb10-33a6-4303-a276-29320ffe3631	6811811116	1	2611022	\N	2026-11-13 15:16:59+07	2026-11-14 16:41:55.137+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:55.136315+07	fingerprint	\N	\N	\N	\N	\N	\N
b2a6c78d-3cda-4be6-a91e-51688a668e77	6811811116	1	2611021	\N	2026-11-11 07:43:09+07	2026-11-11 09:16:49.732+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:49.732078+07	fingerprint	\N	\N	\N	\N	\N	\N
194c4850-e593-49e9-bf68-d7ba4444ae08	6811811116	1	2611022	\N	2026-11-13 12:19:43+07	2026-11-14 16:41:49.136+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:49.136225+07	fingerprint	\N	\N	\N	\N	\N	\N
a828397c-0de6-48d6-b41e-5c227688738c	6811811116	1	26090201	\N	2026-11-11 07:43:45+07	2026-11-11 09:16:53.776+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:53.776309+07	fingerprint	\N	\N	\N	\N	\N	\N
b65d90ed-453f-41d6-a92b-5a39d2345e3f	6811811116	1	2611101	\N	2026-11-11 07:44:22+07	2026-11-11 09:16:54.002+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:54.002172+07	fingerprint	\N	\N	\N	\N	\N	\N
82218f46-9111-45cd-a00c-b31e2051a2e4	6811811116	1	2611022	\N	2026-11-11 07:46:26+07	2026-11-11 09:16:54.506+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:54.505628+07	fingerprint	\N	\N	\N	\N	\N	\N
647b1228-88cc-4879-be2e-5278cc876ee2	6811811116	1	260817	\N	2026-11-11 07:47:10+07	2026-11-11 09:16:54.712+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:54.712014+07	fingerprint	\N	\N	\N	\N	\N	\N
d16201c2-dade-4c27-b442-188191279e2d	6811811116	1	506001	\N	2026-11-11 07:50:13+07	2026-11-11 09:16:56.236+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:16:56.235694+07	fingerprint	\N	\N	\N	\N	\N	\N
6f1c8df5-f57e-400a-bee0-b53028d536f8	6811811116	1	506001	\N	2026-11-13 12:24:17+07	2026-11-14 16:41:52.334+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:52.333894+07	fingerprint	\N	\N	\N	\N	\N	\N
f46746f7-5788-4a35-b9a9-ded001c7341d	6811811116	1	26090201	\N	2026-11-13 12:26:15+07	2026-11-14 16:41:52.546+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:52.546052+07	fingerprint	\N	\N	\N	\N	\N	\N
51b31844-3852-47e2-b8f9-40cdbd21d71b	6811811116	1	2610281	\N	2026-11-11 07:57:33+07	2026-11-11 09:17:01.202+07	2026-11-11	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-11 09:17:01.201466+07	fingerprint	\N	\N	\N	\N	\N	\N
e8874b7c-9d61-4d25-9e7f-21f07db1ee88	6811811116	1	260817	\N	2026-11-04 12:11:13+07	2026-11-07 11:05:28.76+07	2026-11-04	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:28.760307+07	fingerprint	\N	\N	\N	\N	\N	\N
be81fb32-9bb4-4e50-80c3-5039d8912b9a	6811811116	1	2611021	\N	2026-11-13 15:22:37+07	2026-11-14 16:41:55.346+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:55.346069+07	fingerprint	\N	\N	\N	\N	\N	\N
7aa8838e-ca23-4b09-bd6e-a0939101cad8	6811811116	1	2611021	\N	2026-11-13 10:30:59+07	2026-11-14 16:41:47.817+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:47.816986+07	fingerprint	\N	\N	\N	\N	\N	\N
0259ef3e-7e1c-40b3-8877-108c6d4c1c8f	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-13 10:30:31+07	2026-11-14 16:41:47.586+07	2026-11-13	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:47.586275+07	fingerprint	\N	\N	\N	\N	\N	\N
288adf70-b6ec-42e3-b419-0a3cfc125392	6811811116	1	2611091	\N	2026-11-13 12:57:19+07	2026-11-14 16:41:52.987+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:52.986308+07	fingerprint	\N	\N	\N	\N	\N	\N
be24371f-16c5-4275-bfc6-c317d00765eb	6811811116	1	26090201	\N	2026-11-13 13:00:34+07	2026-11-14 16:41:53.197+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:53.197021+07	fingerprint	\N	\N	\N	\N	\N	\N
df0877dc-1558-4ab5-8bfe-766c2e047c47	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-13 12:28:34+07	2026-11-14 16:41:52.756+07	2026-11-13	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:41:52.756263+07	fingerprint	\N	\N	\N	\N	\N	\N
810b4878-1096-48fc-acbf-034920466cb2	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-13 13:01:38+07	2026-11-14 16:41:53.407+07	2026-11-13	afternoon_in	t	\N	\N	1	\N	2026-11-14 16:41:53.406308+07	fingerprint	\N	\N	\N	\N	\N	\N
15ad4595-b8a9-428f-8b2b-d4393228f065	6811811116	1	260817	\N	2026-11-13 13:01:55+07	2026-11-14 16:41:53.616+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:53.615837+07	fingerprint	\N	\N	\N	\N	\N	\N
ae457f98-8e22-4cff-82f7-d0da080f3da9	6811811116	1	2611021	\N	2026-11-13 13:04:02+07	2026-11-14 16:41:53.836+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:53.836131+07	fingerprint	\N	\N	\N	\N	\N	\N
7c3502f4-5253-4fbe-8abb-ca7e023a2222	6811811116	1	506001	\N	2026-11-13 13:15:39+07	2026-11-14 16:41:54.287+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:54.286296+07	fingerprint	\N	\N	\N	\N	\N	\N
a6de4bbd-21dd-4a16-abfc-cee269ea0415	6811811116	1	2611021	\N	2026-11-04 12:11:21+07	2026-11-07 11:05:28.971+07	2026-11-04	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:28.9704+07	fingerprint	\N	\N	\N	\N	\N	\N
e0422add-8105-4cfc-a47f-0b1c789256c1	6811811116	1	2610281	\N	2026-11-13 17:08:00+07	2026-11-14 16:41:55.566+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:55.566118+07	fingerprint	\N	\N	\N	\N	\N	\N
bee39573-c335-44f8-a155-edb5ac6c1573	6811811116	1	26090201	\N	2026-11-04 12:18:22+07	2026-11-07 11:05:29.18+07	2026-11-04	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:29.180282+07	fingerprint	\N	\N	\N	\N	\N	\N
35870a4c-6919-4908-b397-fa98c3a568a5	6811811116	1	260817	\N	2026-11-13 17:27:03+07	2026-11-14 16:41:56.217+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:56.216289+07	fingerprint	\N	\N	\N	\N	\N	\N
fbcb6053-a147-4df1-ada6-55df1e066090	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-13 17:12:36+07	2026-11-14 16:41:55.776+07	2026-11-13	leave	t	\N	\N	\N	\N	2026-11-14 16:41:55.776225+07	fingerprint	\N	\N	\N	\N	12	\N
d9f63741-5bfc-4150-85d2-d498fc0179b9	6811811116	1	2611091	\N	2026-11-13 17:17:46+07	2026-11-14 16:41:55.997+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:55.9969+07	fingerprint	\N	\N	\N	\N	\N	\N
027fdc07-aa1c-458e-8831-07650acb718d	6811811116	1	2610171	\N	2026-11-13 17:37:42+07	2026-11-14 16:41:56.436+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:56.436078+07	fingerprint	\N	\N	\N	\N	\N	\N
22a019d7-71b6-4616-8298-856c2dcd4dd2	6811811116	1	260817	\N	2026-11-07 12:07:03+07	2026-11-07 12:07:12.759+07	2026-11-07	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-07 12:07:12.755437+07	fingerprint	\N	\N	\N	\N	\N	\N
09956b2a-9599-4504-ae70-d98b3dd746e3	6811811116	1	2611091	\N	2026-11-16 12:03:15+07	2026-11-17 09:13:06.226+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:06.225845+07	fingerprint	\N	\N	\N	\N	\N	\N
632f9058-ec49-413d-803f-83a01b952a75	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-09 07:40:29+07	2026-11-09 07:40:42.643+07	2026-11-09	morning_in	t	\N	\N	\N	\N	2026-11-09 07:40:42.639196+07	fingerprint	\N	\N	\N	\N	\N	\N
90b3a247-2257-4e91-8780-fbeb082d571e	6811811116	1	2611022	\N	2026-11-16 12:08:33+07	2026-11-17 09:13:31.399+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:31.399237+07	fingerprint	\N	\N	\N	\N	\N	\N
8dbc3ff9-1024-4ed2-a5d8-852094136b51	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-13 17:38:16+07	2026-11-14 16:41:56.646+07	2026-11-13	leave	t	\N	\N	\N	\N	2026-11-14 16:41:56.646173+07	fingerprint	\N	\N	\N	\N	38	\N
a41fb501-8fc7-4f43-8429-28417531e77d	6811811116	1	2611161	\N	2026-11-16 07:52:01+07	2026-11-16 08:22:56.372+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:56.370505+07	fingerprint	\N	\N	\N	\N	\N	\N
578bb154-4794-4a4d-95ba-ef34b1f1e204	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-14 17:00:14+07	2026-11-14 17:00:36.308+07	2026-11-14	leave	t	\N	\N	\N	\N	2026-11-14 17:00:36.304305+07	fingerprint	\N	\N	\N	\N	\N	\N
44b05789-7598-43c1-8497-2b453f58c2d4	6811811116	1	2611022	\N	2026-11-14 17:01:33+07	2026-11-14 17:01:55.171+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 17:01:55.167327+07	fingerprint	\N	\N	\N	\N	\N	\N
de307d39-d24b-4074-8011-5abb82f36fea	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-12 17:00:00+07	2026-11-16 08:22:59.741+07	2026-11-12	leave	t	\N	\N	\N	\N	2026-11-16 08:22:59.737213+07	app	8f8505e3-936f-4a85-8f68-056e4f4911e1	\N	\N	\N	\N	\N
9c76cbd3-d186-42fc-ae3b-0ec1ed9b95f6	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-14 17:09:05+07	2026-11-14 17:09:27.932+07	2026-11-14	leave	t	\N	\N	\N	\N	2026-11-14 17:09:27.92923+07	fingerprint	\N	\N	\N	\N	9	\N
00a5819c-17c5-4b4a-9a90-4d29a3e8d06a	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-14 17:00:00+07	2026-11-16 08:23:04.521+07	2026-11-14	leave	t	\N	\N	\N	\N	2026-11-16 08:23:04.52018+07	app	354505d0-62b2-43c5-8191-e83e1edd387c	\N	\N	\N	\N	\N
3a4e75b2-5651-46a9-a260-0b404a3ebf1b	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-14 17:32:01+07	2026-11-14 17:32:23.579+07	2026-11-14	leave	t	\N	\N	\N	\N	2026-11-14 17:32:23.574947+07	fingerprint	\N	\N	\N	\N	32	\N
9d02eec6-6183-4515-9bbb-cb11d6a8369d	6811811116	1	2610281	\N	2026-11-14 17:44:27+07	2026-11-14 17:44:49.702+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 17:44:49.699335+07	fingerprint	\N	\N	\N	\N	\N	\N
b04b2d02-e06c-418d-9ee9-c4f5aa1adfe3	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-14 18:24:40+07	2026-11-16 08:22:53.019+07	2026-11-14	leave	t	\N	\N	\N	\N	2026-11-16 08:22:52.922732+07	fingerprint	\N	\N	\N	\N	84	\N
74b385aa-baaa-4bc8-ab73-0dd68c3b4e2c	6811811116	1	2610171	\N	2026-11-14 18:24:57+07	2026-11-16 08:22:53.321+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:53.321025+07	fingerprint	\N	\N	\N	\N	\N	\N
f547d1e0-c2e1-4fbf-a5e4-5bb052e1a523	6811811116	1	2611021	\N	2026-11-16 12:03:31+07	2026-11-17 09:13:06.45+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:06.449751+07	fingerprint	\N	\N	\N	\N	\N	\N
8003340d-176e-4f82-bfff-34b00b5fcb56	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-16 07:50:29+07	2026-11-16 08:22:56.15+07	2026-11-16	morning_in	t	\N	\N	\N	\N	2026-11-16 08:22:56.150526+07	fingerprint	\N	\N	\N	\N	\N	\N
b9fffedd-7fa3-4494-b3d6-187cd87345d6	6811811116	1	2611161	\N	2026-11-16 12:05:08+07	2026-11-17 09:13:08.12+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:08.119529+07	fingerprint	\N	\N	\N	\N	\N	\N
a6609922-142d-46cd-a546-8370dd42e37e	6811811116	1	2611163	\N	2026-11-16 12:05:39+07	2026-11-17 09:13:30.787+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:30.783308+07	fingerprint	\N	\N	\N	\N	\N	\N
e33ac050-914b-41e3-87b8-70c2e63e95d6	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-16 07:35:06+07	2026-11-16 08:22:54.622+07	2026-11-16	morning_in	t	\N	\N	\N	\N	2026-11-16 08:22:54.620434+07	fingerprint	\N	\N	\N	\N	\N	\N
3052906c-413e-45d6-8f06-97666bf1a79f	6811811116	1	2611021	\N	2026-11-16 07:30:40+07	2026-11-16 08:22:54.201+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:54.201022+07	fingerprint	\N	\N	\N	\N	\N	\N
7c6091cb-8e6e-441a-8794-7a914c48ba26	6811811116	1	2611091	\N	2026-11-16 07:30:47+07	2026-11-16 08:22:54.41+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:54.410443+07	fingerprint	\N	\N	\N	\N	\N	\N
8be8c916-a5c3-4207-90f6-5b95e7b8c585	6811811116	1	2611022	\N	2026-11-16 10:01:48+07	2026-11-17 09:13:03.925+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:03.916186+07	fingerprint	\N	\N	\N	\N	\N	\N
d84b85b6-5878-461d-a46a-4899f96203b9	6811811116	1	2610171	\N	2026-11-16 07:38:21+07	2026-11-16 08:22:54.832+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:54.830958+07	fingerprint	\N	\N	\N	\N	\N	\N
b0816424-ed5e-440b-952b-49df18cdb40a	6811811116	1	26090201	\N	2026-11-16 07:45:21+07	2026-11-16 08:22:55.061+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:55.060978+07	fingerprint	\N	\N	\N	\N	\N	\N
256d6efb-7675-478c-b7cb-a984efa63f2b	6811811116	1	2611101	\N	2026-11-16 07:45:45+07	2026-11-16 08:22:55.281+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:55.281155+07	fingerprint	\N	\N	\N	\N	\N	\N
14cc8bc9-1d1a-43b3-9b25-b38f9e9b9c7f	6811811116	1	2611022	\N	2026-11-16 07:48:01+07	2026-11-16 08:22:55.51+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:55.510605+07	fingerprint	\N	\N	\N	\N	\N	\N
67503e52-4095-4bb6-8579-1547edc9eaeb	6811811116	1	260817	\N	2026-11-16 07:49:40+07	2026-11-16 08:22:55.71+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:55.710338+07	fingerprint	\N	\N	\N	\N	\N	\N
d7eae5ba-b53e-425f-b9b8-6f78a5340e96	6811811116	1	506001	\N	2026-11-16 07:50:26+07	2026-11-16 08:22:55.931+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-16 08:22:55.931363+07	fingerprint	\N	\N	\N	\N	\N	\N
629eae1a-2d2d-49b0-90a8-31d0fc5983f5	6811811116	1	2611164	\N	2026-11-16 10:17:12+07	2026-11-17 09:13:04.161+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:04.160849+07	fingerprint	\N	\N	\N	\N	\N	\N
226e4e3a-5946-48ed-9fe9-22bbbd516238	6811811116	1	2611022	\N	2026-11-16 10:19:34+07	2026-11-17 09:13:04.38+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:04.379795+07	fingerprint	\N	\N	\N	\N	\N	\N
1ed00476-0059-44ea-b21d-68712b292ee2	6811811116	1	2611164	\N	2026-11-16 12:00:02+07	2026-11-17 09:13:04.609+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:04.60922+07	fingerprint	\N	\N	\N	\N	\N	\N
402f1ae6-63e9-431e-bf4b-6695249c5af8	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-16 07:30:18+07	2026-11-16 08:22:53.982+07	2026-11-16	morning_in	t	\N	\N	\N	\N	2026-11-16 08:22:53.981742+07	fingerprint	\N	\N	\N	\N	\N	\N
a50e070b-52e6-4459-a5b0-643d89ea922d	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-16 12:00:11+07	2026-11-17 09:13:04.83+07	2026-11-16	lunch_out	t	\N	\N	\N	\N	2026-11-17 09:13:04.829958+07	fingerprint	\N	\N	\N	\N	\N	\N
6204fc78-25d4-4630-9b06-147e84ccb894	6811811116	1	26090201	\N	2026-11-16 12:10:16+07	2026-11-17 09:13:31.609+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:31.608852+07	fingerprint	\N	\N	\N	\N	\N	\N
ef527fcc-80b3-4bad-a660-28ca921826cc	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-16 07:20:46+07	2026-11-16 08:22:53.76+07	2026-11-16	morning_in	t	\N	\N	\N	\N	2026-11-16 08:22:53.760452+07	fingerprint	\N	\N	\N	\N	\N	\N
8e59efb6-dcb2-42f2-ba7d-c0c5e9ae1fe7	6811811116	1	2611162	\N	2026-11-16 12:04:41+07	2026-11-17 09:13:07.91+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:07.909679+07	fingerprint	\N	\N	\N	\N	\N	\N
db6b459c-e918-40b4-b595-99bf3c3ab994	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-16 06:50:05+07	2026-11-16 08:22:53.537+07	2026-11-16	morning_in	t	\N	\N	\N	\N	2026-11-16 08:22:53.535114+07	fingerprint	\N	\N	\N	\N	\N	\N
9ec02466-04e7-4961-9a6b-9fac3f41f36f	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-16 12:07:19+07	2026-11-17 09:13:30.989+07	2026-11-16	lunch_out	t	\N	\N	\N	\N	2026-11-17 09:13:30.989107+07	fingerprint	\N	\N	\N	\N	\N	\N
fa5953b2-1540-4431-8431-f90f8eea8709	6811811116	1	260817	\N	2026-11-16 12:07:30+07	2026-11-17 09:13:31.189+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:31.189258+07	fingerprint	\N	\N	\N	\N	\N	\N
f46011b1-16bd-4b0a-848e-ce14aa8762d5	6811811116	1	506001	\N	2026-11-16 12:13:31+07	2026-11-17 09:13:31.82+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:31.819261+07	fingerprint	\N	\N	\N	\N	\N	\N
d0717a40-336f-4b0f-b7bf-079ed1c1c077	6811811116	1	2611164	\N	2026-11-16 12:38:00+07	2026-11-17 09:13:32.019+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:32.018712+07	fingerprint	\N	\N	\N	\N	\N	\N
c59808a9-c9a4-4f95-81f4-881e980ccb61	6811811116	1	2610171	\N	2026-10-31 07:10:48+07	2026-11-02 14:18:47.457+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:47.457051+07	fingerprint	\N	\N	\N	\N	\N	\N
5a512411-1602-4603-97d2-7b94aeebfc11	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-31 07:15:04+07	2026-11-02 14:18:47.667+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:47.667164+07	fingerprint	\N	\N	\N	\N	\N	\N
b254d300-5543-465e-bc7e-7c331d18d4b3	6811811116	1	606001	\N	2026-10-31 07:05:44+07	2026-11-02 14:18:47.057+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:47.057129+07	fingerprint	\N	\N	\N	\N	\N	\N
d054c1d9-6f9a-45e2-a261-3f7ea9af0a4d	6811811116	1	2609261	\N	2026-11-02 07:05:07+07	2026-11-02 14:18:53.036+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:53.036994+07	fingerprint	\N	\N	\N	\N	\N	\N
94abc21f-5687-4ee8-be2a-02a4caad9f05	6811811116	1	606001	\N	2026-11-02 07:29:38+07	2026-11-02 14:18:53.447+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:53.447574+07	fingerprint	\N	\N	\N	\N	\N	\N
2ef14519-6c60-4ae8-b504-2cd117a36122	6811811116	1	26090201	\N	2026-11-02 07:47:13+07	2026-11-02 14:18:54.697+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:54.697331+07	fingerprint	\N	\N	\N	\N	\N	\N
b6a7d074-4ab6-47d8-af44-5d6e4edc1cac	6811811116	1	506001	\N	2026-11-02 12:48:02+07	2026-11-02 14:18:57.177+07	2026-11-02	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:57.177309+07	fingerprint	\N	\N	\N	\N	\N	\N
c0058ace-61da-42d3-9ce2-2f4be661477f	6811811116	1	2611022	\N	2026-11-13 18:23:32+07	2026-11-14 16:41:59.166+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:59.165928+07	fingerprint	\N	\N	\N	\N	\N	\N
718f8fc6-f599-4c65-b043-c1cc8932a07f	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-07 12:22:26+07	2026-11-07 12:22:35.466+07	2026-11-07	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-07 12:22:35.46202+07	fingerprint	\N	\N	\N	\N	\N	\N
2352c27d-71d6-4835-a3ca-da8948cfa510	6811811116	1	2611091	\N	2026-11-09 07:42:23+07	2026-11-09 07:42:38.445+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:42:38.441554+07	fingerprint	\N	\N	\N	\N	\N	\N
b775526f-c67c-487d-a9c0-0ce04b5687d2	6811811116	1	2611091	\N	2026-11-14 07:40:56+07	2026-11-14 16:42:00.656+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:00.655952+07	fingerprint	\N	\N	\N	\N	\N	\N
3d5c3e71-a374-4fb0-9443-d9e3516805a6	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-13 07:45:43+07	2026-11-14 16:41:43.846+07	2026-11-13	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:43.846227+07	fingerprint	\N	\N	\N	\N	\N	\N
a964f654-6091-4f59-955f-75a77dae04a2	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-13 10:19:05+07	2026-11-14 16:41:47.377+07	2026-11-13	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:47.376578+07	fingerprint	\N	\N	\N	\N	\N	\N
0a2137f4-58aa-4648-aa0b-a68c51b23da4	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-13 10:31:34+07	2026-11-14 16:41:48.037+07	2026-11-13	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:48.036314+07	fingerprint	\N	\N	\N	\N	\N	\N
7c02fea2-e413-4944-8c09-5e6163390668	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-13 12:18:17+07	2026-11-14 16:41:48.907+07	2026-11-13	lunch_out	t	\N	\N	\N	\N	2026-11-14 16:41:48.906485+07	fingerprint	\N	\N	\N	\N	\N	\N
33755182-9983-49a3-9215-91046bad2a05	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-13 13:05:37+07	2026-11-14 16:41:54.056+07	2026-11-13	afternoon_in	t	\N	\N	5	\N	2026-11-14 16:41:54.056203+07	fingerprint	\N	\N	\N	\N	\N	\N
5e70d87b-5956-4e13-83c2-cc2a3797b975	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-13 17:40:55+07	2026-11-14 16:41:56.857+07	2026-11-13	leave	t	\N	\N	\N	\N	2026-11-14 16:41:56.856252+07	fingerprint	\N	\N	\N	\N	40	\N
f0a85c58-4ca3-467e-af66-9a4cee0e03f5	6811811116	1	506001	\N	2026-11-13 17:43:50+07	2026-11-14 16:41:57.066+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:57.066103+07	fingerprint	\N	\N	\N	\N	\N	\N
d0dde14c-7a12-4ebc-a4ff-fa58c221e36a	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-14 07:15:18+07	2026-11-14 16:42:00.016+07	2026-11-14	morning_in	t	\N	\N	\N	\N	2026-11-14 16:42:00.016145+07	fingerprint	\N	\N	\N	\N	\N	\N
764c9804-6279-4876-ba41-7b3ab334a89f	6811811116	1	506001	\N	2026-10-23 13:54:44+07	2026-10-23 13:54:46.509+07	2026-10-23	\N	f	outside_window	first_scan_not_in_entry_window	\N	\N	2026-10-23 13:54:46.50749+07	fingerprint	\N	\N	\N	\N	\N	\N
e995f876-32d8-47fc-9837-cd52a7a687bd	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-13 17:54:25+07	2026-11-14 16:41:57.286+07	2026-11-13	leave	t	\N	\N	\N	\N	2026-11-14 16:41:57.286172+07	fingerprint	\N	\N	\N	\N	54	\N
2283cbe5-a0e9-4641-8885-fafda2b165c9	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-13 17:54:43+07	2026-11-14 16:41:57.496+07	2026-11-13	leave	t	\N	\N	\N	\N	2026-11-14 16:41:57.496145+07	fingerprint	\N	\N	\N	\N	54	\N
488552ea-6c9c-4046-b2b0-068cc37b56c8	6811811116	1	2610171	\N	2026-10-23 17:37:01+07	2026-10-23 17:37:24.132+07	2026-10-23	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-23 17:37:24.130473+07	fingerprint	\N	\N	\N	\N	37	\N
9acef3cf-63da-4e5e-9bec-0c99d26582cd	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-13 21:56:09+07	2026-11-14 16:41:59.386+07	2026-11-13	leave	f	duplicate_in_window	\N	\N	\N	2026-11-14 16:41:59.38611+07	fingerprint	\N	\N	\N	\N	296	\N
42edd1cb-baf3-40cf-adf1-db8675b806b3	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-13 17:58:53+07	2026-11-14 16:41:58.73+07	2026-11-13	leave	t	\N	\N	\N	\N	2026-11-14 16:41:58.729341+07	fingerprint	\N	\N	\N	\N	58	\N
30f10d47-e905-42d8-91a6-02afd1fdf0d7	6811811116	1	260831	\N	2026-10-23 17:30:39+07	2026-10-23 17:32:39.57+07	2026-10-23	leave	t	\N	\N	\N	\N	2026-10-23 17:32:39.569207+07	fingerprint	\N	\N	\N	\N	30	\N
631fbbb1-c341-403b-97a0-945573d04125	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-13 18:00:05.965+07	2026-11-13 18:00:05.968+07	2026-11-13	leave	f	duplicate_in_window	\N	\N	\N	2026-11-13 18:00:05.965323+07	app	931166b2-dc18-43a3-9c01-98a82059d140	7.9257879	98.3954536	13.197999954223633	60	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-13/865373db-6e05-4f6c-896d-c0318c77a3e4.jpg
08cd9e4e-1d9b-4288-b451-bdef2a3eed5d	6811811116	1	26090201	\N	2026-11-13 18:18:33+07	2026-11-14 16:41:58.956+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:58.956226+07	fingerprint	\N	\N	\N	\N	\N	\N
0b94e5c7-1551-4e68-8c74-80eca2e285a2	6811811116	1	260831	\N	2026-10-23 17:43:01+07	2026-10-23 17:43:04.575+07	2026-10-23	leave	f	duplicate_in_window	\N	\N	\N	2026-10-23 17:43:04.573303+07	fingerprint	\N	\N	\N	\N	43	\N
4109ce9d-96cd-44e4-8ffd-0931e13791e9	6811811116	1	2611101	\N	2026-11-13 21:56:58+07	2026-11-14 16:41:59.606+07	2026-11-13	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:41:59.606161+07	fingerprint	\N	\N	\N	\N	\N	\N
040ea5d3-2dc8-465f-b768-185b9c23d89d	6811811116	1	506001	\N	2026-10-23 17:46:23+07	2026-10-23 17:46:33.061+07	2026-10-23	leave	t	\N	\N	\N	\N	2026-10-23 17:46:33.058988+07	fingerprint	\N	\N	\N	\N	46	\N
75fc3f03-30df-492b-b576-d1993d4b2d9f	6811811116	1	2610281	\N	2026-11-14 07:42:50+07	2026-11-14 16:42:00.876+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:00.876019+07	fingerprint	\N	\N	\N	\N	\N	\N
5bd66ef6-e3d8-4db5-af33-eaf03612e52b	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-14 06:58:11+07	2026-11-14 16:41:59.807+07	2026-11-14	morning_in	t	\N	\N	\N	\N	2026-11-14 16:41:59.80661+07	fingerprint	\N	\N	\N	\N	\N	\N
f0a9df10-7ec2-4651-8179-746b41d89435	6811811116	1	2611101	\N	2026-11-14 07:36:10+07	2026-11-14 16:42:00.446+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:00.446054+07	fingerprint	\N	\N	\N	\N	\N	\N
807a1d38-b78b-47d5-9b2f-8fa1119d2935	6811811116	1	2611022	\N	2026-11-14 07:45:32+07	2026-11-14 16:42:01.086+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:01.086176+07	fingerprint	\N	\N	\N	\N	\N	\N
579ae1e0-8e8a-442d-9bbc-d4217028c1f4	6811811116	1	2610171	\N	2026-11-14 07:45:54+07	2026-11-14 16:42:01.287+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:01.286142+07	fingerprint	\N	\N	\N	\N	\N	\N
6cc9b90e-941f-4277-8cf2-13d9406eca7b	6811811116	1	26081101	\N	2026-10-23 17:50:20+07	2026-10-26 08:04:53.334+07	2026-10-23	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-26 08:04:53.311857+07	fingerprint	\N	\N	\N	\N	50	\N
bf113018-852f-4aa7-8d0d-932d040b415d	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-14 07:45:58+07	2026-11-14 16:42:01.815+07	2026-11-14	morning_in	t	\N	\N	\N	\N	2026-11-14 16:42:01.81488+07	fingerprint	\N	\N	\N	\N	\N	\N
76e0d31a-9fe7-44ca-b74a-19ab12631b41	6811811116	1	260831	\N	2026-10-26 09:08:04+07	2026-10-26 09:08:04.552+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 09:08:04.550277+07	fingerprint	\N	\N	\N	\N	\N	\N
2d739404-272c-4477-ab2c-5152e586c3e5	6811811116	1	26090201	\N	2026-11-14 07:47:07+07	2026-11-14 16:42:02.036+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:02.036025+07	fingerprint	\N	\N	\N	\N	\N	\N
d3d53da1-8fb5-4d41-a646-7d6e014daa04	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-14 07:31:56+07	2026-11-14 16:42:00.226+07	2026-11-14	morning_in	t	\N	\N	\N	\N	2026-11-14 16:42:00.225963+07	fingerprint	\N	\N	\N	\N	\N	\N
9fa4d0ad-00f6-4cb2-911e-a9b793a09d20	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-06 12:40:20+07	2026-11-07 11:05:47.82+07	2026-11-06	afternoon_in	t	\N	\N	\N	\N	2026-11-07 11:05:47.819882+07	fingerprint	\N	\N	\N	\N	\N	\N
d27865af-6ea8-42db-a85d-dd4c2dd2d577	6811811116	1	506001	\N	2026-10-26 17:38:41+07	2026-10-26 17:38:42.627+07	2026-10-26	leave	t	\N	\N	\N	\N	2026-10-26 17:38:42.624831+07	fingerprint	\N	\N	\N	\N	38	\N
35c60bdf-19cf-4c7b-8dfa-eb789caea443	6811811116	1	2609261	\N	2026-10-26 17:12:30+07	2026-10-26 17:12:34.365+07	2026-10-26	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-26 17:12:34.36373+07	fingerprint	\N	\N	\N	\N	12	\N
ccac4c79-fbe8-418f-b19f-ab84d586a337	6811811116	1	260817	\N	2026-10-26 12:08:03+07	2026-10-26 12:08:03.505+07	2026-10-26	lunch_out	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-26 12:08:03.503684+07	fingerprint	\N	\N	\N	\N	\N	\N
80a57554-b5cd-4d65-bdf8-3ad370e04f53	6811811116	1	260831	\N	2026-10-26 09:31:43+07	2026-10-26 09:31:43.593+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 09:31:43.584074+07	fingerprint	\N	\N	\N	\N	\N	\N
897420e4-052b-4587-8aaa-b6936e4af620	6811811116	1	606001	\N	2026-10-26 17:12:44+07	2026-10-26 17:13:32.242+07	2026-10-26	leave	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-26 17:13:32.240703+07	fingerprint	\N	\N	\N	\N	12	\N
0c7753f7-207f-411d-8278-51135d300610	6811811116	1	260817	\N	2026-10-26 17:04:46+07	2026-10-26 17:04:47.18+07	2026-10-26	leave	t	\N	\N	\N	\N	2026-10-26 17:04:47.176668+07	fingerprint	\N	\N	\N	\N	4	\N
e9568066-2fe2-4e54-9ca1-ab58dae87a45	6811811116	1	2609121	\N	2026-10-26 17:27:46+07	2026-10-26 17:28:33.528+07	2026-10-26	leave	t	\N	\N	\N	\N	2026-10-26 17:28:33.525539+07	fingerprint	\N	\N	\N	\N	27	\N
717e7241-f161-43b8-8eb8-8d0212650bf0	6811811116	1	26090201	\N	2026-10-26 18:00:25+07	2026-10-26 18:00:30.87+07	2026-10-26	leave	t	\N	\N	\N	\N	2026-10-26 18:00:30.868509+07	fingerprint	\N	\N	\N	\N	60	\N
2d6bbaa0-fba2-455e-8996-cb4faa8c25ea	6811811116	1	260817	\N	2026-10-26 13:28:09+07	2026-10-26 13:28:09.92+07	2026-10-26	afternoon_in	t	\N	\N	28	\N	2026-10-26 13:28:09.910195+07	fingerprint	\N	\N	\N	\N	\N	\N
2a9119b4-b17a-4a32-9331-7ad854c6d018	6811811116	1	260831	\N	2026-10-26 09:37:23+07	2026-10-26 09:37:23.899+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 09:37:23.896352+07	fingerprint	\N	\N	\N	\N	\N	\N
3a9ae597-172f-4a3e-b711-540b8ac2b20d	6811811116	1	26090201	\N	2026-10-26 12:02:05+07	2026-10-26 12:02:05.798+07	2026-10-26	lunch_out	t	\N	first_scan_not_in_entry_window	\N	\N	2026-10-26 12:02:05.796344+07	fingerprint	\N	\N	\N	\N	\N	\N
a495f275-95be-42d8-9229-160e1a4327f3	6811811116	1	26090201	\N	2026-10-26 12:48:27+07	2026-10-26 12:48:27.772+07	2026-10-26	afternoon_in	t	\N	\N	\N	\N	2026-10-26 12:48:27.770298+07	fingerprint	\N	\N	\N	\N	\N	\N
bbd6d308-924d-4cad-836c-d68b4c18b9f2	6811811116	1	2609121	\N	2026-10-26 12:37:56+07	2026-10-26 12:37:57.086+07	2026-10-26	afternoon_in	t	\N	\N	\N	\N	2026-10-26 12:37:57.084627+07	fingerprint	\N	\N	\N	\N	\N	\N
f1222141-1f88-434e-a0e6-9dea8a9791fc	6811811116	1	2609121	\N	2026-10-26 13:14:22+07	2026-10-26 13:14:43.119+07	2026-10-26	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 13:14:43.109877+07	fingerprint	\N	\N	\N	\N	\N	\N
a9eeb037-58d6-4625-8c04-f7b7d63f6cc6	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-06 17:00:20+07	2026-11-07 11:05:49.54+07	2026-11-06	leave	t	\N	\N	\N	\N	2026-11-07 11:05:49.539856+07	fingerprint	\N	\N	\N	\N	\N	\N
a2ed7f8a-bb5b-4869-983f-d8bbfb3e585b	6811811116	1	260831	\N	2026-10-26 09:39:28+07	2026-10-26 09:39:29.244+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 09:39:29.241757+07	fingerprint	\N	\N	\N	\N	\N	\N
78d21815-e775-4ed5-9d6b-c4f09f16eece	6811811116	1	260831	\N	2026-10-26 09:41:23+07	2026-10-26 09:41:24.164+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 09:41:24.16239+07	fingerprint	\N	\N	\N	\N	\N	\N
b5de770f-3971-423e-8d4a-b296852bc863	6811811116	1	260831	\N	2026-10-26 09:47:53+07	2026-10-26 09:47:53.711+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 09:47:53.708295+07	fingerprint	\N	\N	\N	\N	\N	\N
25cd42e3-d5dc-4e8e-bc17-d98b65e36a74	6811811116	1	260831	\N	2026-10-26 11:09:57+07	2026-10-26 11:09:57.763+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 11:09:57.755711+07	fingerprint	\N	\N	\N	\N	\N	\N
c35ab60b-d659-441e-8479-e592f0855262	6811811116	1	260831	\N	2026-10-26 11:32:40+07	2026-10-26 11:32:40.523+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 11:32:40.519838+07	fingerprint	\N	\N	\N	\N	\N	\N
f764ddec-4c4e-4247-847f-757bcdc03c85	6811811116	1	260831	\N	2026-10-26 11:51:09+07	2026-10-26 11:51:09.55+07	2026-10-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-10-26 11:51:09.541317+07	fingerprint	\N	\N	\N	\N	\N	\N
8df4152c-f04e-4c1f-8e23-ace30de12d1f	6811811116	1	260831	\N	2026-10-26 12:10:35+07	2026-10-26 12:10:35.576+07	2026-10-26	lunch_out	t	\N	\N	\N	\N	2026-10-26 12:10:35.573913+07	fingerprint	\N	\N	\N	\N	\N	\N
9f080204-f8e7-44a6-849a-d35873ff69da	6811811116	1	260831	\N	2026-10-26 12:29:52+07	2026-10-26 12:29:53.145+07	2026-10-26	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-10-26 12:29:53.139387+07	fingerprint	\N	\N	\N	\N	\N	\N
7d487fe6-7646-4bba-91a0-e63aa33439f4	6811811116	1	2610171	\N	2026-10-28 07:33:32+07	2026-10-28 08:28:07.901+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:07.89883+07	fingerprint	\N	\N	\N	\N	\N	\N
053091bf-711b-4a1c-84fa-c1afbb3b0805	6811811116	1	506001	\N	2026-10-27 07:48:35+07	2026-10-27 07:49:18.749+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:49:18.749495+07	fingerprint	\N	\N	\N	\N	\N	\N
133458d4-b370-4408-a579-3044ddb13777	6811811116	1	506001	\N	2026-10-27 12:53:42+07	2026-10-27 12:54:00.101+07	2026-10-27	afternoon_in	t	\N	\N	\N	\N	2026-10-27 12:54:00.099327+07	fingerprint	\N	\N	\N	\N	\N	\N
781ee07f-79c6-4c09-8db9-741558f82062	6811811116	1	260831	\N	2026-10-27 07:09:36+07	2026-10-27 07:13:17.725+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:13:17.723131+07	fingerprint	\N	\N	\N	\N	\N	\N
a0bfd280-0304-49e2-9c85-34d9869a37f5	6811811116	1	26090201	\N	2026-10-27 07:48:32+07	2026-10-27 07:49:18.521+07	2026-10-27	morning_in	t	\N	\N	\N	\N	2026-10-27 07:49:18.512602+07	fingerprint	\N	\N	\N	\N	\N	\N
7737ed06-7600-4559-ba86-0cef62871a41	6811811116	1	26090201	\N	2026-10-27 12:36:44+07	2026-10-27 12:36:46.29+07	2026-10-27	afternoon_in	t	\N	\N	\N	\N	2026-10-27 12:36:46.287457+07	fingerprint	\N	\N	\N	\N	\N	\N
528166fc-a7f2-4c56-b5a4-a8195b77bfbc	6811811116	1	26090201	\N	2026-10-27 12:53:30+07	2026-10-27 12:53:34.964+07	2026-10-27	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-10-27 12:53:34.956061+07	fingerprint	\N	\N	\N	\N	\N	\N
5c2a2ef1-5b4d-475b-8ef0-13285477c31f	6811811116	1	260817	\N	2026-10-28 12:14:10+07	2026-11-02 14:18:26.328+07	2026-10-28	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:26.327787+07	fingerprint	\N	\N	\N	\N	\N	\N
d8ef4fbe-81df-418e-85f0-10ce0e2d7a34	6811811116	1	2610281	\N	2026-10-28 08:35:54+07	2026-10-28 10:06:35.801+07	2026-10-28	morning_in	t	\N	\N	35	\N	2026-10-28 10:06:35.795714+07	fingerprint	\N	\N	\N	\N	\N	\N
2d64f7d6-052d-4c8e-89b1-a5ed91ac6220	6811811116	1	2609261	\N	2026-10-28 07:16:44+07	2026-10-28 08:28:03.78+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:03.699278+07	fingerprint	\N	\N	\N	\N	\N	\N
56b5862c-8381-426f-807a-dd4a49da4a49	6811811116	1	260817	\N	2026-10-28 13:08:11+07	2026-11-02 14:18:26.968+07	2026-10-28	afternoon_in	t	\N	\N	8	\N	2026-11-02 14:18:26.968081+07	fingerprint	\N	\N	\N	\N	\N	\N
a06062b9-6f04-4f7b-a957-be294b9314fd	6811811116	1	26061601	\N	2026-10-28 07:37:03+07	2026-10-28 08:28:08.116+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:08.115392+07	fingerprint	\N	\N	\N	\N	\N	\N
81d23238-5d7c-4911-8f97-a55cb80907f4	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-28 11:52:51+07	2026-11-02 14:18:25.7+07	2026-10-28	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:25.695616+07	fingerprint	\N	\N	\N	\N	\N	\N
5a8df111-cf6e-4e97-aa3b-a2516be8c261	6811811116	1	26090201	\N	2026-10-28 07:48:41+07	2026-10-28 08:28:15.186+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:15.184817+07	fingerprint	\N	\N	\N	\N	\N	\N
758d7a20-5154-40e0-8c21-ba46eff4c75f	6811811116	1	2511033	\N	2026-10-28 12:12:07+07	2026-11-02 14:18:25.917+07	2026-10-28	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:25.917597+07	fingerprint	\N	\N	\N	\N	\N	\N
980c411c-67bb-4963-b41b-fcf876bf3959	6811811116	1	2511033	\N	2026-10-28 13:08:18+07	2026-11-02 14:18:27.167+07	2026-10-28	afternoon_in	t	\N	\N	8	\N	2026-11-02 14:18:27.167584+07	fingerprint	\N	\N	\N	\N	\N	\N
9c83fa49-6fe9-4ce1-b1bb-75da476deecd	6811811116	1	260817	\N	2026-10-28 07:57:31+07	2026-10-28 08:28:17.742+07	2026-10-28	morning_in	t	\N	\N	\N	\N	2026-10-28 08:28:17.741766+07	fingerprint	\N	\N	\N	\N	\N	\N
ed2d9589-c0ae-4151-bec4-6c16ce4d3fb9	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-28 12:13:51+07	2026-11-02 14:18:26.118+07	2026-10-28	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:26.117704+07	fingerprint	\N	\N	\N	\N	\N	\N
9cee8ac6-b6ad-4321-9305-1d71871e4532	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-28 12:24:50+07	2026-11-02 14:18:26.548+07	2026-10-28	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:26.548513+07	fingerprint	\N	\N	\N	\N	\N	\N
80947f9e-8309-469f-a3cc-d75e0d1edf56	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-28 12:58:56+07	2026-11-02 14:18:26.767+07	2026-10-28	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:26.767606+07	fingerprint	\N	\N	\N	\N	\N	\N
0c6aea9b-9f8d-4cdc-9b22-ab613c9de9c8	6811811116	1	2511033	\N	2026-10-29 12:35:14+07	2026-11-02 14:18:37.698+07	2026-10-29	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:37.697988+07	fingerprint	\N	\N	\N	\N	\N	\N
28c48287-0d2f-4450-954e-cb95f9804482	6811811116	1	2511033	\N	2026-10-29 13:08:24+07	2026-11-02 14:18:38.107+07	2026-10-29	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:38.107302+07	fingerprint	\N	\N	\N	\N	\N	\N
c35529b7-629f-49ba-a5b2-0d97adf7890f	6811811116	1	506001	\N	2026-10-29 07:46:54+07	2026-11-02 14:18:34.967+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:34.967475+07	fingerprint	\N	\N	\N	\N	\N	\N
d5bf2b4e-8ae7-4129-b90f-0019b41505f8	6811811116	1	2610101	\N	2026-10-29 07:44:06+07	2026-11-02 14:18:34.735+07	2026-10-29	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:34.734656+07	fingerprint	\N	\N	\N	\N	\N	\N
431ee356-2a0c-4522-8958-b099f1bcb0fd	6811811116	1	2610281	\N	2026-10-30 07:45:29+07	2026-11-02 14:18:41.923+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:41.923037+07	fingerprint	\N	\N	\N	\N	\N	\N
fc75debb-200b-49f7-9f3e-636821877acf	6811811116	1	606001	\N	2026-10-29 18:17:42+07	2026-11-02 14:18:39.598+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:39.598077+07	fingerprint	\N	\N	\N	\N	77	\N
d857f43d-cc3e-40b2-bb10-00606633ce88	6811811116	1	2511033	\N	2026-10-30 07:51:03+07	2026-11-02 14:18:42.757+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:42.756999+07	fingerprint	\N	\N	\N	\N	\N	\N
41936f70-a62f-467c-a16c-334a12834631	6811811116	1	2610101	\N	2026-10-30 07:49:17+07	2026-11-02 14:18:42.537+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:42.537272+07	fingerprint	\N	\N	\N	\N	\N	\N
d9ce8dcf-0dd3-4a3e-9211-b4271a57c1a9	6811811116	1	26090201	\N	2026-10-30 13:04:26+07	2026-11-02 14:18:44.017+07	2026-10-30	afternoon_in	t	\N	\N	4	\N	2026-11-02 14:18:44.016966+07	fingerprint	\N	\N	\N	\N	\N	\N
5b322f6e-f031-496c-a3a7-78f1649d3d44	6811811116	1	2610281	\N	2026-10-29 18:17:46+07	2026-11-02 14:18:39.817+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:39.817386+07	fingerprint	\N	\N	\N	\N	77	\N
f2b3053f-76a5-46ec-858a-5d58a3fb5cf3	6811811116	1	260817	\N	2026-10-30 07:47:28+07	2026-11-02 14:18:42.127+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:42.127154+07	fingerprint	\N	\N	\N	\N	\N	\N
4a24b5b5-7897-4b42-807a-66160cfe1d48	6811811116	1	26090201	\N	2026-10-30 13:56:15+07	2026-11-02 14:18:44.217+07	2026-10-30	\N	f	outside_window	\N	\N	\N	2026-11-02 14:18:44.217101+07	fingerprint	\N	\N	\N	\N	\N	\N
4dd8e23a-6e97-4315-85f2-3637fd65c37d	6811811116	1	260817	\N	2026-10-29 17:06:09+07	2026-11-02 14:18:38.557+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:38.557186+07	fingerprint	\N	\N	\N	\N	6	\N
5fc8fb59-7e8e-4582-a349-ed4e417de344	6811811116	1	26090201	\N	2026-10-29 17:52:03+07	2026-11-02 14:18:38.777+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:38.777434+07	fingerprint	\N	\N	\N	\N	52	\N
ccf44aff-a42e-4f57-ac33-0c5d1736c299	6811811116	1	260817	\N	2026-10-30 12:37:41+07	2026-11-02 14:18:43.377+07	2026-10-30	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:43.37718+07	fingerprint	\N	\N	\N	\N	\N	\N
9ccec8c8-28d4-4563-aac8-72b394e571a7	6811811116	1	260817	\N	2026-10-30 13:01:45+07	2026-11-02 14:18:43.587+07	2026-10-30	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:43.587328+07	fingerprint	\N	\N	\N	\N	\N	\N
e349d137-8c0b-46f6-a0d1-49ee3cdc5ad0	6811811116	1	2610171	\N	2026-10-30 07:25:22+07	2026-11-02 14:18:41.717+07	2026-10-30	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:41.717283+07	fingerprint	\N	\N	\N	\N	\N	\N
31426261-f0af-494d-bf02-7be6d2bdfd08	6811811116	1	2511033	\N	2026-10-30 12:37:00+07	2026-11-02 14:18:43.177+07	2026-10-30	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:43.177235+07	fingerprint	\N	\N	\N	\N	\N	\N
56c9aecc-bb6e-43af-880c-242d728b6d65	6811811116	1	2511033	\N	2026-10-30 13:01:54+07	2026-11-02 14:18:43.808+07	2026-10-30	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:43.807966+07	fingerprint	\N	\N	\N	\N	\N	\N
256be8bd-a55f-4efe-a5bb-d90694c482a6	6811811116	1	2609261	\N	2026-10-29 18:17:54+07	2026-11-02 14:18:40.016+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:40.01678+07	fingerprint	\N	\N	\N	\N	77	\N
24b7b20d-498d-43d5-a3ca-c06a493554e5	6811811116	1	260817	\N	2026-10-31 12:25:25+07	2026-11-02 14:18:49.307+07	2026-10-31	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:49.306774+07	fingerprint	\N	\N	\N	\N	\N	\N
46413e18-04f8-4526-9d18-c359d93d40c0	6811811116	1	2511033	\N	2026-10-31 07:35:19+07	2026-11-02 14:18:47.877+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:47.877026+07	fingerprint	\N	\N	\N	\N	\N	\N
32d553ce-159f-4c9c-aa21-920db9661a73	6811811116	1	2511033	\N	2026-10-31 12:24:07+07	2026-11-02 14:18:49.106+07	2026-10-31	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:49.106983+07	fingerprint	\N	\N	\N	\N	\N	\N
82c9ccbb-e922-4de1-a24d-de2c8faa45ed	6811811116	1	260817	\N	2026-10-31 12:46:09+07	2026-11-02 14:18:50.127+07	2026-10-31	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:50.126937+07	fingerprint	\N	\N	\N	\N	\N	\N
422441f0-08be-4c9e-a512-e98279b2dc70	6811811116	1	260817	\N	2026-10-31 15:35:33+07	2026-11-02 14:18:50.526+07	2026-10-31	\N	f	outside_window	\N	\N	\N	2026-11-02 14:18:50.52657+07	fingerprint	\N	\N	\N	\N	\N	\N
715825b3-ae7c-4ef1-8d11-1dd91a0b0a47	6811811116	1	2511033	\N	2026-10-31 12:46:04+07	2026-11-02 14:18:49.927+07	2026-10-31	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:49.927102+07	fingerprint	\N	\N	\N	\N	\N	\N
7f2e04ea-687f-448d-b459-d20006d11ac4	6811811116	1	2609121	\N	2026-10-31 07:48:50+07	2026-11-02 14:18:48.277+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:48.277021+07	fingerprint	\N	\N	\N	\N	\N	\N
12126add-7b3e-478b-a0b8-26f5f9970c0c	6811811116	1	2609121	\N	2026-10-31 12:25:39+07	2026-11-02 14:18:49.507+07	2026-10-31	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:49.506988+07	fingerprint	\N	\N	\N	\N	\N	\N
c5fd99f1-3c75-4ccc-a368-0ca305ce3146	6811811116	1	2609121	\N	2026-10-31 13:01:01+07	2026-11-02 14:18:50.326+07	2026-10-31	afternoon_in	t	\N	\N	1	\N	2026-11-02 14:18:50.326963+07	fingerprint	\N	\N	\N	\N	\N	\N
56aa08e3-3f92-43b0-a424-00a25658cb43	6811811116	1	2610101	\N	2026-10-31 07:51:06+07	2026-11-02 14:18:48.897+07	2026-10-31	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:48.897696+07	fingerprint	\N	\N	\N	\N	\N	\N
5a75a29e-6487-434c-8079-e3c51aeb72e3	6811811116	1	2610171	\N	2026-11-02 07:34:08+07	2026-11-02 14:18:53.657+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:53.656981+07	fingerprint	\N	\N	\N	\N	\N	\N
8986c564-6fb9-44ed-b140-8b57f17b51a5	6811811116	1	2609121	\N	2026-11-02 07:55:34+07	2026-11-02 14:18:55.117+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:55.11714+07	fingerprint	\N	\N	\N	\N	\N	\N
3cf35685-b919-4a1a-8020-5c6d83df192a	6811811116	1	2611022	\N	2026-11-02 09:26:22+07	2026-11-02 14:18:55.326+07	2026-11-02	morning_in	t	\N	\N	86	\N	2026-11-02 14:18:55.326792+07	fingerprint	\N	\N	\N	\N	\N	\N
457af567-7629-4d92-9c06-6735516e9c99	6811811116	1	2611021	\N	2026-11-02 07:49:00+07	2026-11-02 14:18:54.906+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:54.906941+07	fingerprint	\N	\N	\N	\N	\N	\N
5494c543-b148-4154-81f5-a56df5fe7b84	6811811116	1	2611021	\N	2026-11-02 12:27:27+07	2026-11-02 14:18:56.557+07	2026-11-02	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:56.557047+07	fingerprint	\N	\N	\N	\N	\N	\N
a56aa772-209b-4e92-8c97-5950e0fa0dbb	6811811116	1	260817	\N	2026-11-02 09:35:59+07	2026-11-02 14:18:55.526+07	2026-11-02	morning_in	t	\N	\N	95	\N	2026-11-02 14:18:55.52674+07	fingerprint	\N	\N	\N	\N	\N	\N
b9c1555a-eaa2-471f-90e1-eea149457ce6	6811811116	1	260817	\N	2026-11-02 12:27:01+07	2026-11-02 14:18:56.357+07	2026-11-02	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:56.357081+07	fingerprint	\N	\N	\N	\N	\N	\N
49c29d80-5ece-4bf8-83a2-2833c881ea04	6811811116	1	2610101	\N	2026-11-02 07:42:43+07	2026-11-02 14:18:54.277+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:54.277106+07	fingerprint	\N	\N	\N	\N	\N	\N
3f99d804-df8e-4224-b3e7-d083dcfcfd28	6811811116	1	2609121	\N	2026-11-02 12:44:01+07	2026-11-02 14:18:56.966+07	2026-11-02	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:56.966932+07	fingerprint	\N	\N	\N	\N	\N	\N
a9fc47b5-09b8-4855-a54b-0021755a2906	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 07:03:36+07	2026-11-02 14:18:52.827+07	2026-11-02	morning_in	t	\N	\N	\N	\N	2026-11-02 14:18:52.827079+07	fingerprint	\N	\N	\N	\N	\N	\N
6c378e30-0f93-49c5-af68-a88a96fa5cf6	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 10:44:32+07	2026-11-02 14:18:55.726+07	2026-11-02	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-02 14:18:55.72677+07	fingerprint	\N	\N	\N	\N	\N	\N
538a19be-b6d7-4d21-a290-aad90ee6f5e5	6811811116	1	2511033	\N	2026-11-02 12:48:12+07	2026-11-02 14:18:57.397+07	2026-11-02	afternoon_in	t	\N	\N	\N	\N	2026-11-02 14:18:57.397782+07	fingerprint	\N	\N	\N	\N	\N	\N
36504657-c6e7-40e1-8a2c-a92857daac78	6811811116	1	26090201	\N	2026-11-02 12:25:32+07	2026-11-02 14:18:56.157+07	2026-11-02	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:56.156912+07	fingerprint	\N	\N	\N	\N	\N	\N
737672bb-3ff9-4b4e-8d0e-499a92fb0d7d	6811811116	1	2611022	\N	2026-11-02 12:23:57+07	2026-11-02 14:18:55.937+07	2026-11-02	lunch_out	t	\N	\N	\N	\N	2026-11-02 14:18:55.93679+07	fingerprint	\N	\N	\N	\N	\N	\N
e0509535-c90b-4510-90da-7077020226cc	6811811116	1	506001	\N	2026-10-30 19:21:41+07	2026-11-02 14:18:46.417+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:46.417143+07	fingerprint	\N	\N	\N	\N	141	\N
84259391-078b-4073-8b63-70fd3bc1cbaf	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-30 19:24:24+07	2026-11-02 14:18:46.627+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:46.62733+07	fingerprint	\N	\N	\N	\N	144	\N
d75e5016-3fb9-4767-bb8b-c989404814df	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-04 10:03:06.742+07	2026-11-04 10:03:06.746+07	2026-11-04	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-04 10:03:06.733529+07	app	26b5df24-27e8-4eb6-b102-f8da62b8758e	\N	\N	\N	\N	\N
07de4d21-40f4-4962-bd4c-34861a5fd1c7	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:30:33+07	2026-11-02 14:30:46.301+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:30:46.295952+07	fingerprint	\N	\N	\N	\N	\N	\N
7180426e-c7c8-4019-84ce-2de5112b4933	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:33:25+07	2026-11-02 14:33:26.151+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:33:26.148044+07	fingerprint	\N	\N	\N	\N	\N	\N
fbc197e9-8098-4481-b27f-4b684d39fbe5	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:40:41+07	2026-11-02 14:40:42.091+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:40:42.080427+07	fingerprint	\N	\N	\N	\N	\N	\N
04d0baf8-ca47-4f8b-a5e1-c4079bc76d64	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:43:19+07	2026-11-02 14:43:20.395+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:43:20.38577+07	fingerprint	\N	\N	\N	\N	\N	\N
a80b15bc-94a2-4041-a198-2d5cfd759fd3	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:51:08+07	2026-11-02 14:51:08.882+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:51:08.872454+07	fingerprint	\N	\N	\N	\N	\N	\N
7a936cde-f8be-4ffb-82ce-5c29fc84f23e	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:52:41+07	2026-11-02 14:52:42.28+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:52:42.268597+07	fingerprint	\N	\N	\N	\N	\N	\N
f6f45de0-30db-4845-9bb0-36a60a45a240	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:54:17+07	2026-11-02 14:54:18.371+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:54:18.368159+07	fingerprint	\N	\N	\N	\N	\N	\N
f2d8ebc5-a46c-4e5a-8288-3a1650737835	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 14:59:58+07	2026-11-02 14:59:59.143+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:59:59.13093+07	fingerprint	\N	\N	\N	\N	\N	\N
88c328f9-f37b-43ee-aee5-8e3a0219e5ae	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 15:03:46+07	2026-11-02 15:03:46.913+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 15:03:46.910642+07	fingerprint	\N	\N	\N	\N	\N	\N
22d8b31a-804b-4eaf-b2df-758babefb968	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 15:05:34+07	2026-11-02 15:05:34.982+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 15:05:34.979928+07	fingerprint	\N	\N	\N	\N	\N	\N
9803c27c-06a3-472d-9069-0bf741a310c6	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 15:11:14+07	2026-11-02 18:20:09.102+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 18:20:09.085667+07	fingerprint	\N	\N	\N	\N	\N	\N
422d3eb9-857e-4088-aebe-5feb8ca73048	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-04 10:03:09.899+07	2026-11-04 10:03:09.899+07	2026-11-04	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-04 10:03:09.890972+07	app	a9b2c0d6-4808-4582-89b4-9a3ae9bb0c29	\N	\N	\N	\N	\N
651fea1a-e5b9-4a01-96c3-63483a5e877c	6811811116	1	2609121	\N	2026-11-02 13:50:08+07	2026-11-02 14:18:59.076+07	2026-11-02	\N	f	outside_window	\N	\N	\N	2026-11-02 14:18:59.076759+07	fingerprint	\N	\N	\N	\N	\N	\N
66b3e7e4-08dc-4b27-913f-26076a04e969	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-04 12:04:08.95+07	2026-11-04 12:04:08.954+07	2026-11-04	lunch_out	t	\N	\N	\N	\N	2026-11-04 12:04:08.948158+07	app	c104062c-a3db-4e1c-8bc2-a4d7095937ff	\N	\N	\N	\N	\N
cf163cfd-5d09-4070-97f8-b661f79cae0f	6811811116	1	2611022	\N	2026-11-02 13:15:23+07	2026-11-02 14:18:57.598+07	2026-11-02	afternoon_in	t	\N	\N	15	\N	2026-11-02 14:18:57.597686+07	fingerprint	\N	\N	\N	\N	\N	\N
69bb24e9-a115-4a70-93c2-753e5e2b2f31	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-05 09:36:28.41+07	2026-11-05 09:36:28.411+07	2026-11-05	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-05 09:36:28.410315+07	app	6f2b5998-ae65-4db9-b129-c3c8189ca461	37.4219983	-122.084	5	\N	\N
8e71fcdd-7c05-4173-97e7-62c6757ebe8c	6811811116	1	2610281	\N	2026-11-02 18:12:58+07	2026-11-02 18:21:19.831+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:21:19.830329+07	fingerprint	\N	\N	\N	\N	72	\N
c15571c0-ce79-4505-89b2-ba4cea209760	6811811116	1	26061601	\N	2026-10-27 17:43:21+07	2026-10-27 18:42:40.643+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:40.64255+07	fingerprint	\N	\N	\N	\N	43	\N
f0316a0a-2679-4b0d-86ea-a26804a2ca5c	6811811116	1	2511033	\N	2026-11-02 17:18:08+07	2026-11-02 18:20:17.279+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:20:17.279118+07	fingerprint	\N	\N	\N	\N	18	\N
c25b615c-895c-4f36-af10-37eae9325ce1	6811811116	1	2610171	\N	2026-10-27 18:09:22+07	2026-10-27 18:42:52.473+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:52.470501+07	fingerprint	\N	\N	\N	\N	69	\N
27d46161-0f01-4d78-941e-1378bbda640e	6811811116	1	260817	\N	2026-10-27 17:04:11+07	2026-10-27 18:42:06.078+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:06.068144+07	fingerprint	\N	\N	\N	\N	4	\N
be1304c7-ff84-4e54-b9d9-17b6aa24977d	6811811116	1	2609261	\N	2026-10-27 17:28:37+07	2026-10-27 18:42:09.426+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:09.425969+07	fingerprint	\N	\N	\N	\N	28	\N
7f051995-da6e-4746-9ff1-caca7e1f3f57	6811811116	1	2609121	\N	2026-10-27 18:30:22+07	2026-10-27 18:42:53.608+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:53.608071+07	fingerprint	\N	\N	\N	\N	90	\N
e3efe9eb-521c-48ff-9a4e-f109af479dd2	6811811116	1	606001	\N	2026-10-27 17:28:54+07	2026-10-27 18:42:11.758+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:11.757557+07	fingerprint	\N	\N	\N	\N	28	\N
3fad2964-7742-41cb-a57e-7ccea0d2e002	6811811116	1	506001	\N	2026-10-27 17:36:49+07	2026-10-27 18:42:16.508+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:16.507687+07	fingerprint	\N	\N	\N	\N	36	\N
d952b7db-74e9-411b-ab2a-c834a8406aca	6811811116	1	260831	\N	2026-10-27 17:39:15+07	2026-10-27 18:42:19.553+07	2026-10-27	leave	t	\N	\N	\N	\N	2026-10-27 18:42:19.553198+07	fingerprint	\N	\N	\N	\N	39	\N
5ee5195d-34eb-4435-9adc-439fbb2e7010	6811811116	1	2610171	\N	2026-11-02 18:13:09+07	2026-11-02 18:21:24.904+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:21:24.902831+07	fingerprint	\N	\N	\N	\N	73	\N
c070c787-e91d-4423-98a4-41ab76ce6543	6811811116	1	26090201	\N	2026-11-02 18:16:26+07	2026-11-02 18:21:26.444+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:21:26.443793+07	fingerprint	\N	\N	\N	\N	76	\N
e3b38f75-017e-485d-9740-773a9531f14d	6811811116	1	2609261	\N	2026-10-28 18:04:39+07	2026-11-02 14:18:28.397+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:28.397602+07	fingerprint	\N	\N	\N	\N	64	\N
9abbb8ef-d97b-4053-97bf-79c03dab1d70	6811811116	1	2610171	\N	2026-10-28 18:07:39+07	2026-11-02 14:18:28.608+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:28.608161+07	fingerprint	\N	\N	\N	\N	67	\N
07dcee70-42a7-4473-b6eb-300184e13c00	6811811116	1	2610281	\N	2026-10-28 18:31:18+07	2026-11-02 14:18:28.817+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:28.81746+07	fingerprint	\N	\N	\N	\N	91	\N
6b45563c-b5ef-4ed6-a00c-940600099104	6811811116	1	26090201	\N	2026-10-28 18:35:50+07	2026-11-02 14:18:29.017+07	2026-10-28	leave	t	\N	\N	\N	\N	2026-11-02 14:18:29.0174+07	fingerprint	\N	\N	\N	\N	95	\N
9a18c8f8-2da1-4a56-8f2d-26220618907b	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-29 18:18:01+07	2026-11-02 14:18:40.217+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:40.217426+07	fingerprint	\N	\N	\N	\N	78	\N
4dc808fe-fb48-46e9-9849-2f22ec72bebd	6811811116	1	26061601	\N	2026-10-29 18:18:47+07	2026-11-02 14:18:40.427+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:40.427261+07	fingerprint	\N	\N	\N	\N	78	\N
e45cff9d-476e-4644-9cf5-d7c1fe77fb8d	6811811116	1	2511033	\N	2026-10-29 17:58:58+07	2026-11-02 14:18:38.977+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:38.976995+07	fingerprint	\N	\N	\N	\N	58	\N
b41497d5-fc15-4222-930e-a0f4c9ec6269	6811811116	1	2610171	\N	2026-10-29 18:20:14+07	2026-11-02 14:18:40.648+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:40.648199+07	fingerprint	\N	\N	\N	\N	80	\N
69cd66fe-f295-4e8d-b0cb-50a32243afef	6811811116	1	506001	\N	2026-10-29 18:17:17+07	2026-11-02 14:18:39.177+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:39.177357+07	fingerprint	\N	\N	\N	\N	77	\N
ea7cea2d-63a0-49cf-93b1-7de6a43a9d2e	6811811116	1	2610101	\N	2026-10-29 18:17:31+07	2026-11-02 14:18:39.387+07	2026-10-29	leave	t	\N	\N	\N	\N	2026-11-02 14:18:39.387396+07	fingerprint	\N	\N	\N	\N	77	\N
331bfa56-4533-412b-93d0-dd597cf23ce0	6811811116	1	2610101	\N	2026-10-30 18:47:49+07	2026-11-02 14:18:44.977+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:44.977084+07	fingerprint	\N	\N	\N	\N	107	\N
c34f9599-4693-4323-a4c3-99d4857d57c4	6811811116	1	2610281	\N	2026-10-30 18:48:08+07	2026-11-02 14:18:45.177+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:45.177098+07	fingerprint	\N	\N	\N	\N	108	\N
bb716fc0-e333-4865-b16c-1b9e4bac7914	6811811116	1	260817	\N	2026-10-30 17:22:56+07	2026-11-02 14:18:44.527+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:44.527292+07	fingerprint	\N	\N	\N	\N	22	\N
e731b29a-4eb0-41a0-874d-8830eae9e384	6811811116	1	26090201	\N	2026-10-30 17:37:03+07	2026-11-02 14:18:44.747+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:44.747704+07	fingerprint	\N	\N	\N	\N	37	\N
8685f804-6b22-442a-98d3-c3005ea83c4a	6811811116	1	2610171	\N	2026-10-30 18:48:37+07	2026-11-02 14:18:45.377+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:45.377357+07	fingerprint	\N	\N	\N	\N	108	\N
6da57e8b-8dc9-451d-be82-a1d8449b9335	6811811116	1	26061601	\N	2026-10-30 18:51:18+07	2026-11-02 14:18:45.597+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:45.597764+07	fingerprint	\N	\N	\N	\N	111	\N
c339024a-b218-4d8f-949e-0aa930144a60	6811811116	1	606001	\N	2026-10-30 18:57:17+07	2026-11-02 14:18:45.81+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:45.809847+07	fingerprint	\N	\N	\N	\N	117	\N
53fe65fd-fee6-40f5-8217-4021a6b1be7d	6811811116	1	2609261	\N	2026-10-30 18:58:46+07	2026-11-02 14:18:46.007+07	2026-10-30	leave	t	\N	\N	\N	\N	2026-11-02 14:18:46.007918+07	fingerprint	\N	\N	\N	\N	118	\N
8cdf45c4-800a-4c30-afcb-e008292ae9ca	6811811116	1	2610171	\N	2026-10-31 17:34:45+07	2026-11-02 14:18:51.167+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:51.16708+07	fingerprint	\N	\N	\N	\N	34	\N
99c079f2-73f7-4a94-8286-2ff660f88196	6811811116	1	26061601	\N	2026-10-31 19:28:17+07	2026-11-02 14:18:52.607+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:52.607827+07	fingerprint	\N	\N	\N	\N	148	\N
2f88c84d-24f6-434a-8af5-32151811a4d1	6811811116	1	2610281	\N	2026-10-31 17:37:44+07	2026-11-02 14:18:51.367+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:51.367009+07	fingerprint	\N	\N	\N	\N	37	\N
235c8371-efd5-459c-afd8-129db8c01a3d	6811811116	1	506001	\N	2026-10-31 17:38:02+07	2026-11-02 14:18:51.567+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:51.566899+07	fingerprint	\N	\N	\N	\N	38	\N
89937976-151e-4c5c-b0f1-57670475c0b3	6811811116	1	2609261	\N	2026-10-31 17:38:48+07	2026-11-02 14:18:51.787+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:51.787118+07	fingerprint	\N	\N	\N	\N	38	\N
2f1c5c05-4c19-42b6-b66a-cf4193c63ebb	6811811116	1	2609121	\N	2026-10-31 17:23:53+07	2026-11-02 14:18:50.747+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:50.747649+07	fingerprint	\N	\N	\N	\N	23	\N
8e1fee10-edee-47a1-82c2-bb705357c52d	6811811116	1	2511033	\N	2026-10-31 17:51:32+07	2026-11-02 14:18:52.008+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:52.007965+07	fingerprint	\N	\N	\N	\N	51	\N
81ae399c-1246-46ba-9ac5-6bc1767880b9	6811811116	1	2610101	\N	2026-10-31 17:26:10+07	2026-11-02 14:18:50.957+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:50.957073+07	fingerprint	\N	\N	\N	\N	26	\N
81b93a55-b2cd-4ab3-bfbd-32d122d5f822	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-10-31 17:59:01+07	2026-11-02 14:18:52.208+07	2026-10-31	leave	t	\N	\N	\N	\N	2026-11-02 14:18:52.207901+07	fingerprint	\N	\N	\N	\N	59	\N
8baa425c-bf2d-4000-80bb-df9c60f8b842	6811811116	1	260817	\N	2026-11-02 17:13:34+07	2026-11-02 18:20:09.661+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:20:09.661441+07	fingerprint	\N	\N	\N	\N	13	\N
df684410-cb45-4348-84df-54e9970709cf	6811811116	1	2611021	\N	2026-11-02 17:17:48+07	2026-11-02 18:20:13.194+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:20:13.189387+07	fingerprint	\N	\N	\N	\N	17	\N
fe56d74e-465a-4c9d-aeb3-10ad7ce9fa9d	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-02 17:18:24+07	2026-11-02 18:20:20.543+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:20:20.543525+07	fingerprint	\N	\N	\N	\N	18	\N
5e0049a2-ecdb-4857-bb77-04b4a7f9a86a	6811811116	1	506001	\N	2026-11-02 18:23:19+07	2026-11-02 18:23:20.893+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:23:20.890585+07	fingerprint	\N	\N	\N	\N	83	\N
6c53d060-fcd1-41b5-a9f0-21f9019ff32a	6811811116	1	2609121	\N	2026-11-02 17:17:56+07	2026-11-02 18:20:13.723+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:20:13.722514+07	fingerprint	\N	\N	\N	\N	17	\N
7d515363-a001-44f5-a336-658994370a97	6811811116	1	2610101	\N	2026-11-02 17:18:43+07	2026-11-02 18:21:15.756+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:21:15.75281+07	fingerprint	\N	\N	\N	\N	18	\N
95a74a5d-9c80-4716-bbea-81f802c38d8e	6811811116	1	2611022	\N	2026-11-02 18:33:17+07	2026-11-02 18:33:19.2+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-02 18:33:19.196844+07	fingerprint	\N	\N	\N	\N	93	\N
d12749cb-faed-46df-8855-bff0423e1c57	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-06 07:42:48.745+07	2026-11-06 07:42:48.756+07	2026-11-06	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-06 07:42:48.732831+07	app	ebe5d4e6-5b5b-4b69-9002-81981c5ec8b6	37.4219983	-122.084	5	\N	\N
fcf9af01-2fba-46eb-8b70-cd833979d981	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-02 19:00:48+07	2026-11-07 10:43:45.293+07	2026-11-02	leave	t	\N	\N	\N	\N	2026-11-07 10:43:45.287891+07	fingerprint	\N	\N	\N	\N	120	\N
3a16d2a0-95f7-463f-94b0-531447699ca4	6811811116	1	606001	\N	2026-11-02 19:12:15+07	2026-11-07 11:05:15.762+07	2026-11-02	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:15.758306+07	fingerprint	\N	\N	\N	\N	132	\N
42ccbf1b-a7f9-454b-b648-9b7ea8010496	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-03 07:43:56+07	2026-11-07 11:05:17.471+07	2026-11-03	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:17.47093+07	fingerprint	\N	\N	\N	\N	\N	\N
a57e15c0-5e22-41a9-a498-ec8e97736b77	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-03 07:01:46+07	2026-11-07 11:05:16.183+07	2026-11-03	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:16.182349+07	fingerprint	\N	\N	\N	\N	\N	\N
c1c409a7-0450-45b7-9384-0bf1fff0b55f	6811811116	1	606001	\N	2026-11-03 07:30:36+07	2026-11-07 11:05:16.831+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:16.830557+07	fingerprint	\N	\N	\N	\N	\N	\N
933f6d11-caef-4a01-9451-e4d201583682	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-03 07:42:35+07	2026-11-07 11:05:17.261+07	2026-11-03	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:17.260947+07	fingerprint	\N	\N	\N	\N	\N	\N
1b7ca137-1a65-4a16-b089-5c73bf2ee9e6	6811811116	1	2610171	\N	2026-11-03 07:28:09+07	2026-11-07 11:05:16.62+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:16.620295+07	fingerprint	\N	\N	\N	\N	\N	\N
de2e5970-aca1-4c23-8289-49df4c1f074b	6811811116	1	506001	\N	2026-11-03 07:30:40+07	2026-11-07 11:05:17.051+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:17.051245+07	fingerprint	\N	\N	\N	\N	\N	\N
16eb5558-a3e6-45f7-94df-afe7574de9b0	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-03 06:48:30+07	2026-11-07 11:05:15.971+07	2026-11-03	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:15.970478+07	fingerprint	\N	\N	\N	\N	\N	\N
94de553f-1dbb-4a65-82d8-a3ab9c287be5	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-03 07:10:20+07	2026-11-07 11:05:16.402+07	2026-11-03	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:16.401267+07	fingerprint	\N	\N	\N	\N	\N	\N
86620f52-85ca-4ab5-aa11-ea2332c302de	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-05 17:48:58.942+07	2026-11-05 17:48:58.944+07	2026-11-05	leave	t	\N	\N	\N	\N	2026-11-05 17:48:58.942995+07	app	2de162ac-f637-4d38-9529-8f1d861cc341	37.4219983	-122.084	5	48	\N
cda12729-4ecb-4c04-8807-f6a084d870c4	6811811116	1	260817	\N	2026-11-03 07:47:33+07	2026-11-07 11:05:18.34+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:18.340189+07	fingerprint	\N	\N	\N	\N	\N	\N
482d6a75-d396-4b71-b0b4-9bf26823be89	6811811116	1	26090201	\N	2026-11-03 18:19:12+07	2026-11-07 11:05:22.852+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:22.851659+07	fingerprint	\N	\N	\N	\N	79	\N
a6db0091-aab8-49b1-93e4-eddaa08552fe	6811811116	1	606001	\N	2026-11-03 18:23:17+07	2026-11-07 11:05:23.07+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:23.070242+07	fingerprint	\N	\N	\N	\N	83	\N
02a73c9d-ea9e-4459-81ac-d5ac10744fac	6811811116	1	2610281	\N	2026-11-03 08:18:04+07	2026-11-07 11:05:18.781+07	2026-11-03	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:18.780491+07	fingerprint	\N	\N	\N	\N	\N	\N
6cb2aff1-0cbe-4420-adfb-db0551fda519	6811811116	1	2611022	\N	2026-11-03 12:01:11+07	2026-11-07 11:05:19.002+07	2026-11-03	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:19.001289+07	fingerprint	\N	\N	\N	\N	\N	\N
52be9041-bba6-4d2a-ad6c-698aeb81fe60	6811811116	1	26090201	\N	2026-11-03 12:03:31+07	2026-11-07 11:05:19.221+07	2026-11-03	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:19.220535+07	fingerprint	\N	\N	\N	\N	\N	\N
0ca657c8-666f-4505-8482-503aec920e26	6811811116	1	260817	\N	2026-11-03 12:03:37+07	2026-11-07 11:05:19.431+07	2026-11-03	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:19.430656+07	fingerprint	\N	\N	\N	\N	\N	\N
616031a6-d36f-49f9-ba0b-58a3ab514e0d	6811811116	1	2611021	\N	2026-11-03 12:04:05+07	2026-11-07 11:05:19.641+07	2026-11-03	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:19.640534+07	fingerprint	\N	\N	\N	\N	\N	\N
474c210a-4855-4b52-8422-ac4ff49f7891	6811811116	1	2610281	\N	2026-11-03 18:55:02+07	2026-11-07 11:05:23.271+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:23.270374+07	fingerprint	\N	\N	\N	\N	115	\N
5aabe258-1b52-4b5e-a6ac-1bfa0cc69796	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-03 12:11:09+07	2026-11-07 11:05:19.861+07	2026-11-03	lunch_out	t	\N	\N	\N	\N	2026-11-07 11:05:19.860546+07	fingerprint	\N	\N	\N	\N	\N	\N
2c59cdae-b32a-4a99-8cf8-d54f09157d93	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-03 18:59:13+07	2026-11-07 11:05:23.49+07	2026-11-03	leave	t	\N	\N	\N	\N	2026-11-07 11:05:23.490339+07	fingerprint	\N	\N	\N	\N	119	\N
7a75f2d9-3856-46a3-8380-37cab45dd4d1	6811811116	1	506001	\N	2026-11-03 19:04:16+07	2026-11-07 11:05:23.711+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:23.710289+07	fingerprint	\N	\N	\N	\N	124	\N
704e8546-4108-475a-975d-ea4c9dffe64c	6811811116	1	506001	\N	2026-11-03 12:12:28+07	2026-11-07 11:05:20.302+07	2026-11-03	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:20.3013+07	fingerprint	\N	\N	\N	\N	\N	\N
183b7326-bd50-4a98-acc3-2d020cce02bc	6811811116	1	506001	\N	2026-11-03 12:26:42+07	2026-11-07 11:05:20.512+07	2026-11-03	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:20.511959+07	fingerprint	\N	\N	\N	\N	\N	\N
5fbef3f4-73ad-4c0d-a544-4a7025ac94a2	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-03 12:26:51+07	2026-11-07 11:05:20.731+07	2026-11-03	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:20.73123+07	fingerprint	\N	\N	\N	\N	\N	\N
b10f85f2-3493-4dfb-8b17-c293e2b442ee	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-03 19:04:26+07	2026-11-07 11:05:23.932+07	2026-11-03	leave	t	\N	\N	\N	\N	2026-11-07 11:05:23.931383+07	fingerprint	\N	\N	\N	\N	124	\N
ef2581a5-6ddd-48ff-9987-59efc01cfd96	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-03 17:49:47+07	2026-11-07 11:05:22.421+07	2026-11-03	leave	t	\N	\N	\N	\N	2026-11-07 11:05:22.420411+07	fingerprint	\N	\N	\N	\N	49	\N
d835b20b-38db-4f14-9190-28d584c325d7	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-03 19:07:09+07	2026-11-07 11:05:24.161+07	2026-11-03	leave	t	\N	\N	\N	\N	2026-11-07 11:05:24.160386+07	fingerprint	\N	\N	\N	\N	127	\N
68cd8b2b-7beb-4c1e-b715-754cbf904a0d	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-03 19:42:19+07	2026-11-07 11:05:24.82+07	2026-11-03	leave	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:24.820233+07	fingerprint	\N	\N	\N	\N	162	\N
d8b30491-ccca-4452-8f93-94011fbd0f2c	6811811116	1	2611022	\N	2026-11-03 12:49:19+07	2026-11-07 11:05:21.161+07	2026-11-03	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:21.160816+07	fingerprint	\N	\N	\N	\N	\N	\N
a9484d8f-511a-42d0-86a8-9b612f93c32c	6811811116	1	260817	\N	2026-11-03 12:58:27+07	2026-11-07 11:05:21.381+07	2026-11-03	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:21.380629+07	fingerprint	\N	\N	\N	\N	\N	\N
94b1de7b-a596-4ad1-b84d-d43d810efce0	6811811116	1	26090201	\N	2026-11-03 13:09:05+07	2026-11-07 11:05:21.591+07	2026-11-03	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:21.590501+07	fingerprint	\N	\N	\N	\N	\N	\N
2298815a-bdc6-4862-8be7-e5d1925b5ad7	6811811116	1	260817	\N	2026-11-03 17:06:12+07	2026-11-07 11:05:21.791+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:21.790371+07	fingerprint	\N	\N	\N	\N	6	\N
d80175ba-6c1f-4a3e-bb92-12090f2810b5	6811811116	1	2611021	\N	2026-11-03 17:06:23+07	2026-11-07 11:05:22.011+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:22.010976+07	fingerprint	\N	\N	\N	\N	6	\N
7b1e2992-fe87-486a-8563-7bb261c4aa66	6811811116	1	2611022	\N	2026-11-03 17:06:33+07	2026-11-07 11:05:22.221+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:22.22044+07	fingerprint	\N	\N	\N	\N	6	\N
c55ae8fb-d9e0-4b9a-82c8-7956fb8a5e52	6811811116	1	2611022	\N	2026-11-04 12:06:00+07	2026-11-07 11:05:28.101+07	2026-11-04	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:28.101019+07	fingerprint	\N	\N	\N	\N	\N	\N
0e51840b-17b0-4d7a-98b3-19d4999e51d4	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-04 07:20:42+07	2026-11-07 11:05:25.27+07	2026-11-04	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:25.269938+07	fingerprint	\N	\N	\N	\N	\N	\N
d63ea0ca-f69a-4215-8a43-542b109d37c5	6811811116	1	506001	\N	2026-11-04 07:44:47+07	2026-11-07 11:05:26.36+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:26.360279+07	fingerprint	\N	\N	\N	\N	\N	\N
f63fa301-6496-452e-900b-23d333e10423	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-04 07:47:59+07	2026-11-07 11:05:26.58+07	2026-11-04	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:26.579823+07	fingerprint	\N	\N	\N	\N	\N	\N
c2160681-ede0-49da-aa20-cb56a4a90af1	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-03 07:54:15+07	2026-11-07 11:05:18.561+07	2026-11-03	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:18.560341+07	fingerprint	\N	\N	\N	\N	\N	\N
d01066c4-1da2-443a-8148-1b32f873e974	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-03 12:12:15+07	2026-11-07 11:05:20.081+07	2026-11-03	lunch_out	t	\N	\N	\N	\N	2026-11-07 11:05:20.080862+07	fingerprint	\N	\N	\N	\N	\N	\N
60161550-6ddb-49d0-94af-326c95428ac1	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-03 12:27:01+07	2026-11-07 11:05:20.951+07	2026-11-03	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:20.951086+07	fingerprint	\N	\N	\N	\N	\N	\N
56142fb3-df75-44f4-aa7a-b9469d5b4db9	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-03 17:51:10+07	2026-11-07 11:05:22.631+07	2026-11-03	leave	t	\N	\N	\N	\N	2026-11-07 11:05:22.63074+07	fingerprint	\N	\N	\N	\N	51	\N
e3cc10b4-174a-45a6-8df4-f82016e3048f	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-03 19:24:48+07	2026-11-07 11:05:24.39+07	2026-11-03	leave	t	\N	\N	\N	\N	2026-11-07 11:05:24.390151+07	fingerprint	\N	\N	\N	\N	144	\N
d52c621e-6896-42d9-9a12-7ba4e6e80939	6811811116	1	2610171	\N	2026-11-03 19:25:00+07	2026-11-07 11:05:24.61+07	2026-11-03	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:24.609934+07	fingerprint	\N	\N	\N	\N	145	\N
9a6beba9-8a35-46f1-9b01-c50757d445fa	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-04 07:19:29+07	2026-11-07 11:05:25.051+07	2026-11-04	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:25.050927+07	fingerprint	\N	\N	\N	\N	\N	\N
21dc1639-5c6c-40c7-9e49-cd9b8f8cd6ca	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-04 07:52:23+07	2026-11-07 11:05:27.661+07	2026-11-04	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:27.660802+07	fingerprint	\N	\N	\N	\N	\N	\N
1018b99f-e3b4-4fa2-8165-6f2573ad05d6	6811811116	1	606001	\N	2026-11-04 07:30:17+07	2026-11-07 11:05:25.502+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:25.50082+07	fingerprint	\N	\N	\N	\N	\N	\N
e78d9d51-999e-46d4-82a3-222bd91bb397	6811811116	1	2610171	\N	2026-11-04 07:33:21+07	2026-11-07 11:05:25.721+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:25.720309+07	fingerprint	\N	\N	\N	\N	\N	\N
3540d2e5-8fbf-4b1b-9aba-547eaf9d5974	6811811116	1	2610281	\N	2026-11-04 07:38:01+07	2026-11-07 11:05:25.931+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:25.931206+07	fingerprint	\N	\N	\N	\N	\N	\N
421b80e8-c139-4909-bd7f-67ca283db90c	6811811116	1	260817	\N	2026-11-04 07:48:43+07	2026-11-07 11:05:26.801+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:26.80103+07	fingerprint	\N	\N	\N	\N	\N	\N
6ffba42b-e352-4705-be4c-eaad06f790ab	6811811116	1	26090201	\N	2026-11-04 07:49:27+07	2026-11-07 11:05:27.01+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:27.010089+07	fingerprint	\N	\N	\N	\N	\N	\N
60becad7-5a02-434a-a148-a3061fe72e65	6811811116	1	2611022	\N	2026-11-04 07:51:56+07	2026-11-07 11:05:27.451+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:27.450767+07	fingerprint	\N	\N	\N	\N	\N	\N
4fc545cd-3279-44c9-a7f4-f0be01ad5c4e	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-04 07:38:33+07	2026-11-07 11:05:26.141+07	2026-11-04	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:26.140805+07	fingerprint	\N	\N	\N	\N	\N	\N
daf0097b-d9e8-4954-a8ae-7dc41d10d459	6811811116	1	2611021	\N	2026-11-04 07:52:36+07	2026-11-07 11:05:27.881+07	2026-11-04	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:27.880871+07	fingerprint	\N	\N	\N	\N	\N	\N
e5805071-950b-4b34-972b-6353037104d1	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-04 07:50:17+07	2026-11-07 11:05:27.231+07	2026-11-04	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:27.230192+07	fingerprint	\N	\N	\N	\N	\N	\N
ac832d8e-bb20-4ba0-80e3-809d38ee4dd4	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-04 12:10:51+07	2026-11-07 11:05:28.311+07	2026-11-04	lunch_out	t	\N	\N	\N	\N	2026-11-07 11:05:28.31058+07	fingerprint	\N	\N	\N	\N	\N	\N
72eddea8-29ce-49b8-a2bf-1fb9875a2ad1	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-04 12:11:02+07	2026-11-07 11:05:28.541+07	2026-11-04	lunch_out	t	\N	\N	\N	\N	2026-11-07 11:05:28.540794+07	fingerprint	\N	\N	\N	\N	\N	\N
6a1c443b-b57d-43fb-b173-d0f338385f19	6811811116	1	506001	\N	2026-11-04 12:26:02+07	2026-11-07 11:05:29.401+07	2026-11-04	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:29.401057+07	fingerprint	\N	\N	\N	\N	\N	\N
448cd3b0-981d-4bcd-a2b8-30bf5fc92a16	6811811116	1	606001	\N	2026-11-05 07:34:09+07	2026-11-07 11:05:34.43+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:34.430205+07	fingerprint	\N	\N	\N	\N	\N	\N
61fd1a85-7b72-4893-bf54-0ffadbe860c5	6811811116	1	2610281	\N	2026-11-05 12:02:46+07	2026-11-07 11:05:37.011+07	2026-11-05	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:37.010023+07	fingerprint	\N	\N	\N	\N	\N	\N
656e2cc7-6ff9-474d-a709-f536ccbfb801	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-05 07:18:38+07	2026-11-07 11:05:34.211+07	2026-11-05	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:34.210369+07	fingerprint	\N	\N	\N	\N	\N	\N
abe0ef04-fa4b-4b3b-b814-8e15fb053539	6811811116	1	260817	\N	2026-11-04 12:28:57+07	2026-11-07 11:05:30.061+07	2026-11-04	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:30.060484+07	fingerprint	\N	\N	\N	\N	\N	\N
080177e6-dfbc-44e3-87d1-3c10ef97baf4	6811811116	1	2611021	\N	2026-11-04 12:29:08+07	2026-11-07 11:05:30.271+07	2026-11-04	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:30.270496+07	fingerprint	\N	\N	\N	\N	\N	\N
5bbc198b-05a5-430e-95be-26fd141353da	6811811116	1	2611022	\N	2026-11-04 13:08:42+07	2026-11-07 11:05:30.481+07	2026-11-04	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:30.480382+07	fingerprint	\N	\N	\N	\N	\N	\N
bff3cb6e-d73e-4d5b-a617-a3aefefbe5da	6811811116	1	506001	\N	2026-11-04 13:22:38+07	2026-11-07 11:05:30.711+07	2026-11-04	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:30.710697+07	fingerprint	\N	\N	\N	\N	\N	\N
91db7c48-d243-4da9-8301-0b2b81a6ca7b	6811811116	1	26090201	\N	2026-11-04 13:22:51+07	2026-11-07 11:05:30.931+07	2026-11-04	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:30.931096+07	fingerprint	\N	\N	\N	\N	\N	\N
324fec0e-c309-44d2-8d7d-497aaea267f3	6811811116	1	2611021	\N	2026-11-04 17:19:15+07	2026-11-07 11:05:31.151+07	2026-11-04	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:31.151021+07	fingerprint	\N	\N	\N	\N	19	\N
4d556974-f3bc-4ffa-ab1d-257ed08ce481	6811811116	1	260817	\N	2026-11-04 17:21:37+07	2026-11-07 11:05:31.37+07	2026-11-04	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:31.370199+07	fingerprint	\N	\N	\N	\N	21	\N
adee0d75-be8b-438b-a0c3-eec3f2b60ed6	6811811116	1	2611022	\N	2026-11-04 17:21:49+07	2026-11-07 11:05:31.59+07	2026-11-04	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:31.58981+07	fingerprint	\N	\N	\N	\N	21	\N
fa21a173-bcfe-4cdc-b16a-d4078f9485a0	6811811116	1	26090201	\N	2026-11-04 17:50:41+07	2026-11-07 11:05:31.81+07	2026-11-04	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:31.810231+07	fingerprint	\N	\N	\N	\N	50	\N
ef92b25f-5efb-4a0a-84d3-3dbaa243de2c	6811811116	1	506001	\N	2026-11-04 17:59:38+07	2026-11-07 11:05:32.02+07	2026-11-04	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:32.020189+07	fingerprint	\N	\N	\N	\N	59	\N
28eccf54-a975-48c6-ad98-c30aeaa045fd	6811811116	1	2610281	\N	2026-11-05 07:36:05+07	2026-11-07 11:05:34.851+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:34.850703+07	fingerprint	\N	\N	\N	\N	\N	\N
123438b9-e352-4d3c-a8bf-6bdf816621fc	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-04 16:19:35.349+07	2026-11-04 16:19:35.35+07	2026-11-04	\N	t	\N	\N	\N	41	2026-11-04 16:19:35.349744+07	app	69a25f63-0e4d-4311-90ac-96b1f766bf5f	7.89	98.3981	25000	\N	\N
d8f36ab7-6a07-4cc6-b097-f63c1a442f0c	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-04 18:01:00+07	2026-11-07 11:05:32.23+07	2026-11-04	leave	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:32.230236+07	fingerprint	\N	\N	\N	\N	61	\N
21376703-d472-459b-956d-95c3e3048853	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-04 12:28:42+07	2026-11-07 11:05:29.84+07	2026-11-04	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:29.840236+07	fingerprint	\N	\N	\N	\N	\N	\N
2ecaa694-b0b6-443d-8d66-a7191f131697	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-04 18:13:13+07	2026-11-07 11:05:32.44+07	2026-11-04	leave	t	\N	\N	\N	\N	2026-11-07 11:05:32.439772+07	fingerprint	\N	\N	\N	\N	73	\N
3d3f54c5-8e04-4bf1-be31-1605d6e31135	6811811116	1	2611022	\N	2026-11-05 12:09:13+07	2026-11-07 11:05:37.22+07	2026-11-05	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:37.220292+07	fingerprint	\N	\N	\N	\N	\N	\N
7ba92161-469c-46b3-b849-46312902c88b	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-04 12:28:34+07	2026-11-07 11:05:29.62+07	2026-11-04	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:29.619673+07	fingerprint	\N	\N	\N	\N	\N	\N
ed8a06c7-fcdb-4b83-a68d-09750f6490bc	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-04 18:13:21+07	2026-11-07 11:05:32.651+07	2026-11-04	leave	t	\N	\N	\N	\N	2026-11-07 11:05:32.650646+07	fingerprint	\N	\N	\N	\N	73	\N
08822acc-9198-46ba-ae91-cea4cec0e44e	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-04 18:15:42+07	2026-11-07 11:05:32.88+07	2026-11-04	leave	t	\N	\N	\N	\N	2026-11-07 11:05:32.880019+07	fingerprint	\N	\N	\N	\N	75	\N
fe164899-bb59-4b43-bdb3-2fcac2ca3258	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-04 18:17:48+07	2026-11-07 11:05:33.11+07	2026-11-04	leave	t	\N	\N	\N	\N	2026-11-07 11:05:33.110064+07	fingerprint	\N	\N	\N	\N	77	\N
a1f97444-6202-4096-90c9-4a032a97ca4f	6811811116	1	606001	\N	2026-11-04 18:18:05+07	2026-11-07 11:05:33.331+07	2026-11-04	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:33.330984+07	fingerprint	\N	\N	\N	\N	78	\N
c59531b7-1047-4143-babf-db7c1951157c	6811811116	1	26090201	\N	2026-11-05 12:12:36+07	2026-11-07 11:05:37.44+07	2026-11-05	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:37.439744+07	fingerprint	\N	\N	\N	\N	\N	\N
492a2ae8-fabd-4160-b54f-5ae7eb2e4481	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-04 18:48:09+07	2026-11-07 11:05:33.54+07	2026-11-04	leave	t	\N	\N	\N	\N	2026-11-07 11:05:33.539952+07	fingerprint	\N	\N	\N	\N	108	\N
d9faa326-75a8-4335-838d-bad9a50a34af	6811811116	1	2610281	\N	2026-11-04 18:49:04+07	2026-11-07 11:05:33.77+07	2026-11-04	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:33.770006+07	fingerprint	\N	\N	\N	\N	109	\N
28ce1103-3c63-4046-95ae-f91698c18a70	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-05 07:51:04+07	2026-11-07 11:05:36.801+07	2026-11-05	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:36.801036+07	fingerprint	\N	\N	\N	\N	\N	\N
50620a69-e24d-4d5f-b9aa-8bd8252cb782	6811811116	1	260817	\N	2026-11-05 12:13:15+07	2026-11-07 11:05:37.651+07	2026-11-05	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:37.651033+07	fingerprint	\N	\N	\N	\N	\N	\N
a48728ff-f90c-43c0-8be5-7c58903a65df	6811811116	1	2611021	\N	2026-11-05 07:45:44+07	2026-11-07 11:05:35.51+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:35.51004+07	fingerprint	\N	\N	\N	\N	\N	\N
bee55bd2-1a36-4bb9-8d3b-1a381808440f	6811811116	1	2611022	\N	2026-11-05 07:47:23+07	2026-11-07 11:05:35.721+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:35.720519+07	fingerprint	\N	\N	\N	\N	\N	\N
f35edbca-890c-4c5d-825e-89fd3f2791c3	6811811116	1	2610171	\N	2026-11-05 07:47:54+07	2026-11-07 11:05:35.94+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:35.940117+07	fingerprint	\N	\N	\N	\N	\N	\N
7511c73f-4cd9-4d35-84de-1fb7d704280c	6811811116	1	26090201	\N	2026-11-05 07:48:43+07	2026-11-07 11:05:36.16+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:36.160101+07	fingerprint	\N	\N	\N	\N	\N	\N
5f11c808-81f8-4ae9-b4f5-75af7b1e534c	6811811116	1	506001	\N	2026-11-05 07:49:51+07	2026-11-07 11:05:36.37+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:36.370253+07	fingerprint	\N	\N	\N	\N	\N	\N
56536b54-13e7-4da4-bb46-5db41a64220f	6811811116	1	260817	\N	2026-11-05 07:50:33+07	2026-11-07 11:05:36.59+07	2026-11-05	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:36.589957+07	fingerprint	\N	\N	\N	\N	\N	\N
c10d2c68-95de-4d90-a7f1-3a7f9fb4525c	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-05 07:45:15+07	2026-11-07 11:05:35.302+07	2026-11-05	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:35.300983+07	fingerprint	\N	\N	\N	\N	\N	\N
7c97dc74-9849-41e2-966e-44e492f0e3aa	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-05 07:34:24+07	2026-11-07 11:05:34.64+07	2026-11-05	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:34.640165+07	fingerprint	\N	\N	\N	\N	\N	\N
d54d8f1c-71d0-4bb4-b3cb-29baa70d0d59	6811811116	1	2611021	\N	2026-11-05 12:13:20+07	2026-11-07 11:05:37.86+07	2026-11-05	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:37.860005+07	fingerprint	\N	\N	\N	\N	\N	\N
a9c65a88-fd97-4572-b196-06fa990bc38f	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-05 07:12:36+07	2026-11-07 11:05:33.98+07	2026-11-05	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:33.980127+07	fingerprint	\N	\N	\N	\N	\N	\N
a8baaec0-dcdf-4569-8cbe-a2c640922cb9	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-05 12:13:54+07	2026-11-07 11:05:38.07+07	2026-11-05	lunch_out	t	\N	\N	\N	\N	2026-11-07 11:05:38.069828+07	fingerprint	\N	\N	\N	\N	\N	\N
34e575ac-5aa2-4466-94d0-38c36ed5cd47	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-05 12:57:47+07	2026-11-07 11:05:39.16+07	2026-11-05	afternoon_in	t	\N	\N	\N	\N	2026-11-07 11:05:39.159863+07	fingerprint	\N	\N	\N	\N	\N	\N
4eccfc73-ad75-472e-ada7-a2702d88aff7	6811811116	1	260817	\N	2026-11-05 12:34:47+07	2026-11-07 11:05:38.52+07	2026-11-05	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:38.519934+07	fingerprint	\N	\N	\N	\N	\N	\N
c4cf8b11-ce4e-4ba5-8ffd-a6036321bdeb	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-05 07:36:23+07	2026-11-07 11:05:35.071+07	2026-11-05	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:35.070427+07	fingerprint	\N	\N	\N	\N	\N	\N
0a75b3a7-c1a8-438f-abb2-b0c8560c7dd5	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-05 12:31:40+07	2026-11-07 11:05:38.301+07	2026-11-05	afternoon_in	t	\N	\N	\N	\N	2026-11-07 11:05:38.300521+07	fingerprint	\N	\N	\N	\N	\N	\N
85d469e6-13b7-4c50-88b7-32fd84fc7e3d	6811811116	1	506001	\N	2026-11-05 12:46:46+07	2026-11-07 11:05:38.951+07	2026-11-05	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:38.950647+07	fingerprint	\N	\N	\N	\N	\N	\N
8acd8c70-5cb0-4bf2-8398-99bafe4644cc	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-05 12:34:51+07	2026-11-07 11:05:38.731+07	2026-11-05	afternoon_in	t	\N	\N	\N	\N	2026-11-07 11:05:38.731173+07	fingerprint	\N	\N	\N	\N	\N	\N
1df04b82-9a33-4add-bbe2-23dae094234d	6811811116	1	26090201	\N	2026-11-05 13:02:24+07	2026-11-07 11:05:39.38+07	2026-11-05	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:39.380028+07	fingerprint	\N	\N	\N	\N	\N	\N
9d4a9918-be3e-4679-be64-f65f4339f642	6811811116	1	2610281	\N	2026-11-05 13:04:54+07	2026-11-07 11:05:39.59+07	2026-11-05	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:39.590084+07	fingerprint	\N	\N	\N	\N	\N	\N
a0058ed4-bc84-4549-bb52-afccec9d7fc1	6811811116	1	2611022	\N	2026-11-05 13:14:57+07	2026-11-07 11:05:39.81+07	2026-11-05	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:39.810257+07	fingerprint	\N	\N	\N	\N	\N	\N
deb0ce7c-8922-4d6a-bf24-c1a381418f8c	6811811116	1	2610171	\N	2026-11-06 07:39:24+07	2026-11-07 11:05:44.36+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:44.360034+07	fingerprint	\N	\N	\N	\N	\N	\N
3f206f6c-97de-420f-8973-73baf2bd0f66	6811811116	1	2610281	\N	2026-11-06 07:40:29+07	2026-11-07 11:05:44.57+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:44.57007+07	fingerprint	\N	\N	\N	\N	\N	\N
afd2576b-5a27-4dff-bd49-0a047bc6f2a5	6811811116	1	260817	\N	2026-11-06 07:46:40+07	2026-11-07 11:05:44.79+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:44.789868+07	fingerprint	\N	\N	\N	\N	\N	\N
ecc67e78-8700-41fb-9182-68a9ca5b7f21	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-05 16:59:57+07	2026-11-07 11:05:40.22+07	2026-11-05	leave	t	\N	\N	\N	1	2026-11-07 11:05:40.219718+07	fingerprint	\N	\N	\N	\N	\N	\N
dbd22129-361a-4fc0-84ab-20d8e8da3747	6811811116	1	2610281	\N	2026-11-05 17:01:56+07	2026-11-07 11:05:40.44+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:40.440109+07	fingerprint	\N	\N	\N	\N	1	\N
a7cd4118-0c9a-4409-a692-d7a507bbef2c	6811811116	1	2611021	\N	2026-11-05 17:13:06+07	2026-11-07 11:05:40.661+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:40.660078+07	fingerprint	\N	\N	\N	\N	13	\N
bc4d8991-a437-4c3b-904e-ebab3d5a72a9	6811811116	1	260817	\N	2026-11-05 17:15:23+07	2026-11-07 11:05:40.88+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:40.879995+07	fingerprint	\N	\N	\N	\N	15	\N
a94de72b-e36f-496e-be38-eda7f1b5483a	6811811116	1	2611022	\N	2026-11-05 17:15:55+07	2026-11-07 11:05:41.09+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:41.090021+07	fingerprint	\N	\N	\N	\N	15	\N
7b1dbcc5-eb21-4824-83df-f5e91e8ca1e7	6811811116	1	506001	\N	2026-11-05 17:21:37+07	2026-11-07 11:05:41.302+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:41.301212+07	fingerprint	\N	\N	\N	\N	21	\N
d3c4ac48-e1e2-4615-8e48-00251cdfc9d1	6811811116	1	606001	\N	2026-11-05 17:21:49+07	2026-11-07 11:05:41.52+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:41.520011+07	fingerprint	\N	\N	\N	\N	21	\N
0fb258c1-a1c1-4578-be25-17de0b935ef4	6811811116	1	2610171	\N	2026-11-05 17:22:09+07	2026-11-07 11:05:41.74+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:41.740243+07	fingerprint	\N	\N	\N	\N	22	\N
9a8650c2-99c1-4142-a691-120a4c671210	6811811116	1	26090201	\N	2026-11-06 07:47:39+07	2026-11-07 11:05:45.001+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:45.000635+07	fingerprint	\N	\N	\N	\N	\N	\N
cca99c46-7a9a-4901-82e2-8be0863cd496	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-05 17:29:12+07	2026-11-07 11:05:41.96+07	2026-11-05	leave	t	\N	\N	\N	\N	2026-11-07 11:05:41.959933+07	fingerprint	\N	\N	\N	\N	29	\N
3769e95e-3586-481a-a1fb-70211ebd990b	6811811116	1	506001	\N	2026-11-06 07:48:36+07	2026-11-07 11:05:45.22+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:45.220001+07	fingerprint	\N	\N	\N	\N	\N	\N
deef15b4-3e95-420c-934b-6246893c8e00	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-05 17:41:36+07	2026-11-07 11:05:42.17+07	2026-11-05	leave	t	\N	\N	\N	\N	2026-11-07 11:05:42.169955+07	fingerprint	\N	\N	\N	\N	41	\N
02467627-8e6f-4fd8-88c6-66e8747c1b1a	6811811116	1	26090201	\N	2026-11-05 17:44:53+07	2026-11-07 11:05:42.401+07	2026-11-05	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:42.401067+07	fingerprint	\N	\N	\N	\N	44	\N
f8f3b164-511d-4c65-a367-015ef2ff960d	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-05 13:25:34+07	2026-11-07 11:05:40.01+07	2026-11-05	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:40.010013+07	fingerprint	\N	\N	\N	\N	\N	\N
f35ea5cc-ff4c-4790-893f-4dc52b21b7b1	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-05 17:47:43+07	2026-11-07 11:05:42.62+07	2026-11-05	leave	t	\N	\N	\N	\N	2026-11-07 11:05:42.619897+07	fingerprint	\N	\N	\N	\N	47	\N
bf94a0c6-c95e-46e7-bcd1-18d3b12fdc2a	6811811116	1	506001	\N	2026-11-06 12:45:47+07	2026-11-07 11:05:48.039+07	2026-11-06	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:48.039434+07	fingerprint	\N	\N	\N	\N	\N	\N
36710003-98eb-4269-b4e6-45e795550b1d	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-05 17:56:08+07	2026-11-07 11:05:42.841+07	2026-11-05	leave	t	\N	\N	\N	\N	2026-11-07 11:05:42.84022+07	fingerprint	\N	\N	\N	\N	56	\N
dd138405-fb19-416c-ace2-5186fc684667	6811811116	1	26090201	\N	2026-11-06 13:08:09+07	2026-11-07 11:05:48.91+07	2026-11-06	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:48.909603+07	fingerprint	\N	\N	\N	\N	\N	\N
8dc56102-2753-4f7e-bb8f-4c1e1df70907	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-05 18:22:59+07	2026-11-07 11:05:43.06+07	2026-11-05	leave	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:43.060168+07	fingerprint	\N	\N	\N	\N	82	\N
d42c359e-c930-4d7c-b1a9-eb9b0eb55e79	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-06 07:49:45+07	2026-11-07 11:05:45.43+07	2026-11-06	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:45.430021+07	fingerprint	\N	\N	\N	\N	\N	\N
cb607cda-853e-47b6-a9da-96452a510a80	6811811116	1	506001	\N	2026-11-06 13:24:14+07	2026-11-07 11:05:49.12+07	2026-11-06	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:49.119465+07	fingerprint	\N	\N	\N	\N	\N	\N
71ffb8a9-7bdd-4cd6-bf18-3eaea1143fcb	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-06 12:32:52+07	2026-11-07 11:05:46.951+07	2026-11-06	afternoon_in	t	\N	\N	\N	\N	2026-11-07 11:05:46.950713+07	fingerprint	\N	\N	\N	\N	\N	\N
ea7d1608-c951-497e-91e4-ec06b4429e4c	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-06 07:38:33+07	2026-11-07 11:05:44.14+07	2026-11-06	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:44.139595+07	fingerprint	\N	\N	\N	\N	\N	\N
5b87483a-52df-4adc-89fa-bae82a723bc1	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-06 06:35:23+07	2026-11-07 11:05:43.49+07	2026-11-06	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:43.489649+07	fingerprint	\N	\N	\N	\N	\N	\N
24056959-d6aa-48b4-8d84-731c4a793476	6811811116	1	606001	\N	2026-11-06 07:05:30+07	2026-11-07 11:05:43.931+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:43.931119+07	fingerprint	\N	\N	\N	\N	\N	\N
46ac5a3b-2061-4e9a-97b5-c34434b8a1dc	6811811116	1	260817	\N	2026-11-06 12:34:31+07	2026-11-07 11:05:47.39+07	2026-11-06	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:47.390046+07	fingerprint	\N	\N	\N	\N	\N	\N
f72986de-a069-40e4-a75e-641dbf6f1c5f	6811811116	1	2611021	\N	2026-11-06 07:50:11+07	2026-11-07 11:05:45.87+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:45.869854+07	fingerprint	\N	\N	\N	\N	\N	\N
7a0da8d1-fe8c-4a0b-880e-7f79389511f7	6811811116	1	2611022	\N	2026-11-06 07:51:26+07	2026-11-07 11:05:46.08+07	2026-11-06	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:46.079757+07	fingerprint	\N	\N	\N	\N	\N	\N
839cdb2f-d65d-4c09-bcd9-d40ae61ec7df	6811811116	1	2611021	\N	2026-11-06 12:07:07+07	2026-11-07 11:05:46.29+07	2026-11-06	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:46.289974+07	fingerprint	\N	\N	\N	\N	\N	\N
50b11a0c-6f30-4a2e-963d-1c7ade2429da	6811811116	1	2611022	\N	2026-11-06 12:08:18+07	2026-11-07 11:05:46.51+07	2026-11-06	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:46.510005+07	fingerprint	\N	\N	\N	\N	\N	\N
f38afd02-b898-4d7d-9b62-4d422d65172d	6811811116	1	26090201	\N	2026-11-06 12:12:01+07	2026-11-07 11:05:46.731+07	2026-11-06	lunch_out	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:46.730757+07	fingerprint	\N	\N	\N	\N	\N	\N
4b1a4f3a-8873-40a4-a929-1ae6389c1112	6811811116	1	2611021	\N	2026-11-06 12:40:09+07	2026-11-07 11:05:47.61+07	2026-11-06	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:47.609895+07	fingerprint	\N	\N	\N	\N	\N	\N
11fbde04-c57c-484a-8bd9-773bc3b772a8	6811811116	1	260817	\N	2026-11-06 13:24:42+07	2026-11-07 11:05:49.331+07	2026-11-06	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:49.330684+07	fingerprint	\N	\N	\N	\N	\N	\N
013fbdcb-1caa-4015-a068-4d4d4d790116	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-06 06:32:01+07	2026-11-07 11:05:43.28+07	2026-11-06	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:43.279824+07	fingerprint	\N	\N	\N	\N	\N	\N
ac4e8ae0-80fd-4188-a2cf-0c42c20e4bdb	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-06 07:00:52+07	2026-11-07 11:05:43.71+07	2026-11-06	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:43.710111+07	fingerprint	\N	\N	\N	\N	\N	\N
acc419be-d023-4ab9-a186-c9fcdc0e5a4d	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-06 12:33:08+07	2026-11-07 11:05:47.16+07	2026-11-06	afternoon_in	t	\N	\N	\N	\N	2026-11-07 11:05:47.15993+07	fingerprint	\N	\N	\N	\N	\N	\N
713daf79-5f28-47c6-af8a-02c0df19c14a	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-06 12:45:52+07	2026-11-07 11:05:48.251+07	2026-11-06	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:48.250629+07	fingerprint	\N	\N	\N	\N	\N	\N
764d1761-b2ee-4c7a-8ede-10a714a9b000	6811811116	1	2611022	\N	2026-11-06 12:50:00+07	2026-11-07 11:05:48.68+07	2026-11-06	afternoon_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:48.67971+07	fingerprint	\N	\N	\N	\N	\N	\N
d6f72182-f0f9-4e1a-a95b-1433389839a9	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-06 12:13:45.839+07	2026-11-06 12:13:45.842+07	2026-11-06	lunch_out	t	\N	\N	\N	\N	2026-11-06 12:13:45.839916+07	app	2687d76d-2d4e-4473-a2a0-376e6cc2a0cc	37.4219983	-122.084	5	\N	\N
4643b604-7728-4f27-b7e6-1c2d6a48a5a2	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-06 07:50:02+07	2026-11-07 11:05:45.651+07	2026-11-06	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:45.650628+07	fingerprint	\N	\N	\N	\N	\N	\N
ad669b29-47ac-4b3e-9b0f-7c629f352eed	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-06 12:45:59+07	2026-11-07 11:05:48.46+07	2026-11-06	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-07 11:05:48.459883+07	fingerprint	\N	\N	\N	\N	\N	\N
f1129dc5-1578-40f8-85f7-8ecd3780b225	6811811116	1	2611021	\N	2026-11-06 17:06:47+07	2026-11-07 11:05:49.76+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:49.75997+07	fingerprint	\N	\N	\N	\N	6	\N
ce42607c-e0aa-4754-82fd-90908788ea88	6811811116	1	260817	\N	2026-11-06 17:11:47+07	2026-11-07 11:05:49.97+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:49.969937+07	fingerprint	\N	\N	\N	\N	11	\N
406e9503-69c5-431e-a2f7-208753afbc96	6811811116	1	2610281	\N	2026-11-06 17:14:36+07	2026-11-07 11:05:50.192+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:50.191286+07	fingerprint	\N	\N	\N	\N	14	\N
8f1db981-2f30-4621-90e5-b2a6e4b3c606	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-06 17:17:52+07	2026-11-07 11:05:50.41+07	2026-11-06	leave	t	\N	\N	\N	\N	2026-11-07 11:05:50.410017+07	fingerprint	\N	\N	\N	\N	17	\N
3b781940-1b57-4e96-9a85-d0fae6151deb	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-06 20:47:00.393+07	2026-11-06 20:47:00.394+07	2026-11-06	leave	f	duplicate_in_window	\N	\N	\N	2026-11-06 20:47:00.393228+07	app	42ca1023-f8d6-4ea0-a52f-f52ad1aafc8d	7.9257846	98.3954548	13.536999702453613	227	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-06/7762900f-2815-4c1d-9ed4-7fc21f581b83.jpg
4a113fca-c3a9-4845-84a7-c5e45548d38c	6811811116	1	2611022	\N	2026-11-06 17:21:22+07	2026-11-07 11:05:50.63+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:50.629591+07	fingerprint	\N	\N	\N	\N	21	\N
f624b563-58c9-4c53-bd38-7fd1167cc872	6811811116	1	506001	\N	2026-11-06 17:23:11+07	2026-11-07 11:05:50.84+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:50.839774+07	fingerprint	\N	\N	\N	\N	23	\N
cf339e46-0eaf-4281-b448-24b744b86e63	6811811116	1	506001	\N	2026-11-07 07:50:51+07	2026-11-07 11:05:55.22+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:55.220065+07	fingerprint	\N	\N	\N	\N	\N	\N
dd82e489-962c-45bc-9092-a1bb7df4f401	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-06 17:25:49+07	2026-11-07 11:05:51.06+07	2026-11-06	leave	t	\N	\N	\N	\N	2026-11-07 11:05:51.060256+07	fingerprint	\N	\N	\N	\N	25	\N
3dafe966-2fad-40a1-85e6-2edbf8d20b13	6811811116	1	2610171	\N	2026-11-06 17:30:45+07	2026-11-07 11:05:51.291+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:51.29033+07	fingerprint	\N	\N	\N	\N	30	\N
f5f0bb11-7fe0-4266-8efb-286235f6780c	6811811116	1	606001	\N	2026-11-06 17:45:21+07	2026-11-07 11:05:51.511+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:51.510361+07	fingerprint	\N	\N	\N	\N	45	\N
fc531bf3-f686-4ec9-8e4f-ffefb366aebd	6811811116	1	2611021	\N	2026-11-07 07:51:16+07	2026-11-07 11:05:55.43+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:55.429718+07	fingerprint	\N	\N	\N	\N	\N	\N
ccb991b3-9018-423a-a4b3-b812e2d7478e	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-06 17:50:43+07	2026-11-07 11:05:51.731+07	2026-11-06	leave	t	\N	\N	\N	\N	2026-11-07 11:05:51.730393+07	fingerprint	\N	\N	\N	\N	50	\N
6d93045d-407e-4e1c-aa1c-8b114d878d17	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-06 17:55:01+07	2026-11-07 11:05:51.951+07	2026-11-06	leave	t	\N	\N	\N	\N	2026-11-07 11:05:51.950483+07	fingerprint	\N	\N	\N	\N	55	\N
3fdbfee3-6349-4087-927f-3edde61b287e	6811811116	1	26090201	\N	2026-11-06 18:09:29+07	2026-11-07 11:05:52.17+07	2026-11-06	leave	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:52.169646+07	fingerprint	\N	\N	\N	\N	69	\N
bbfee5b9-e7a6-4536-925f-a33429424dfb	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-06 20:28:18+07	2026-11-07 11:05:52.39+07	2026-11-06	leave	t	\N	\N	\N	\N	2026-11-07 11:05:52.389588+07	fingerprint	\N	\N	\N	\N	208	\N
4d8284bb-5ea2-4964-94bd-cc6960f88652	6811811116	1	606001	\N	2026-11-07 07:39:23+07	2026-11-07 11:05:53.28+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:53.279776+07	fingerprint	\N	\N	\N	\N	\N	\N
21c55846-f737-4fb4-8463-1e142c9087d4	6811811116	1	2610281	\N	2026-11-07 07:40:34+07	2026-11-07 11:05:53.501+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:53.500539+07	fingerprint	\N	\N	\N	\N	\N	\N
582ec2d4-612c-4d6c-b59f-07c1b4968db9	6811811116	1	260817	\N	2026-11-07 07:40:49+07	2026-11-07 11:05:53.72+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:53.719799+07	fingerprint	\N	\N	\N	\N	\N	\N
fa9dd2b6-47bd-4cea-821b-9cc73bc9e873	6811811116	1	2610171	\N	2026-11-07 07:41:54+07	2026-11-07 11:05:53.94+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:53.939666+07	fingerprint	\N	\N	\N	\N	\N	\N
3ba50482-fcc1-450d-ab47-5689aedc3370	6811811116	1	26090201	\N	2026-11-07 07:47:23+07	2026-11-07 11:05:54.151+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:54.150456+07	fingerprint	\N	\N	\N	\N	\N	\N
e9b5ea83-8ed9-40ba-a09e-b07ac3d2ee50	6811811116	1	2611022	\N	2026-11-07 07:48:54+07	2026-11-07 11:05:54.359+07	2026-11-07	morning_in	f	unmatched_employee_code	\N	\N	\N	2026-11-07 11:05:54.359336+07	fingerprint	\N	\N	\N	\N	\N	\N
cd15a396-9d4e-4b1e-977a-c44e7a87c47c	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-07 07:49:28+07	2026-11-07 11:05:54.792+07	2026-11-07	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:54.789895+07	fingerprint	\N	\N	\N	\N	\N	\N
79ab7988-5a96-4b95-8b30-9d80ef949dd8	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-07 07:38:40+07	2026-11-07 11:05:53.051+07	2026-11-07	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:53.050421+07	fingerprint	\N	\N	\N	\N	\N	\N
b32cefb4-cbd1-4a13-9548-d3e9138f44fb	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-07 07:49:11+07	2026-11-07 11:05:54.57+07	2026-11-07	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:54.569772+07	fingerprint	\N	\N	\N	\N	\N	\N
186fd907-835a-440c-839c-4151a73364b1	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-07 07:16:23+07	2026-11-07 11:05:52.83+07	2026-11-07	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:52.829929+07	fingerprint	\N	\N	\N	\N	\N	\N
9d1dd009-dc01-474a-b635-49ecde5ef67c	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-07 07:49:58+07	2026-11-07 11:05:55.01+07	2026-11-07	morning_in	t	\N	\N	\N	\N	2026-11-07 11:05:55.009954+07	fingerprint	\N	\N	\N	\N	\N	\N
01f1509a-180d-4887-8c6e-77cd9994f349	6811811116	1	2610281	\N	2026-11-09 07:43:30+07	2026-11-09 07:43:49.945+07	2026-11-09	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-09 07:43:49.940816+07	fingerprint	\N	\N	\N	\N	\N	\N
e8d6a44b-1eaa-4d10-bf05-0971b2c37542	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-07 12:28:06+07	2026-11-07 12:28:15.614+07	2026-11-07	lunch_out	t	\N	\N	\N	\N	2026-11-07 12:28:15.61119+07	fingerprint	\N	\N	\N	\N	\N	\N
b7bffeb3-c0a4-4965-ab27-825e5c2c6b29	6811811116	1	260817	\N	2026-11-14 07:51:06+07	2026-11-14 16:42:02.876+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:02.876026+07	fingerprint	\N	\N	\N	\N	\N	\N
42c49489-3b08-436f-92e1-38951fa212e3	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-14 07:47:58+07	2026-11-14 16:42:02.236+07	2026-11-14	morning_in	t	\N	\N	\N	\N	2026-11-14 16:42:02.235879+07	fingerprint	\N	\N	\N	\N	\N	\N
9139f922-926d-4052-9654-86679388fd44	6811811116	1	506001	\N	2026-11-14 07:49:00+07	2026-11-14 16:42:02.656+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:02.655882+07	fingerprint	\N	\N	\N	\N	\N	\N
ad1158b3-77a8-4644-b1d9-2b03c08fa781	6811811116	1	2611021	\N	2026-11-14 07:54:11+07	2026-11-14 16:42:04.092+07	2026-11-14	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-14 16:42:04.091947+07	fingerprint	\N	\N	\N	\N	\N	\N
dbe59484-a1e0-49f3-ab78-f6dc5e7d1674	6811811116	1	2611161	\N	2026-11-16 12:43:16+07	2026-11-17 09:13:32.429+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:32.429259+07	fingerprint	\N	\N	\N	\N	\N	\N
af7e613d-7720-4973-8026-2e78dc378c29	6811811116	1	2611162	\N	2026-11-16 12:43:29+07	2026-11-17 09:13:32.629+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:32.629159+07	fingerprint	\N	\N	\N	\N	\N	\N
3a6afd12-062b-47fc-b65b-0ffa27360c5e	6811811116	1	2611163	\N	2026-11-16 12:43:52+07	2026-11-17 09:13:32.829+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:32.828956+07	fingerprint	\N	\N	\N	\N	\N	\N
15da2072-d3af-4304-a480-2c3663c3ab1b	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-16 18:17:49+07	2026-11-17 09:13:37.769+07	2026-11-16	leave	t	\N	\N	\N	\N	2026-11-17 09:13:37.768712+07	fingerprint	\N	\N	\N	\N	77	\N
dbe22d0e-d795-487a-bc7b-970045f873b6	6811811116	1	2611164	\N	2026-11-16 18:17:55+07	2026-11-17 09:13:37.989+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:37.988797+07	fingerprint	\N	\N	\N	\N	\N	\N
4c6f0cf6-3f50-4634-85b4-4750ee12448f	6811811116	1	260817	\N	2026-11-16 12:45:24+07	2026-11-17 09:13:33.229+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:33.228585+07	fingerprint	\N	\N	\N	\N	\N	\N
1ac9a990-fcdb-4a11-acc5-48f0bd3a7898	6811811116	1	506001	\N	2026-11-16 12:45:38+07	2026-11-17 09:13:33.439+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:33.438588+07	fingerprint	\N	\N	\N	\N	\N	\N
ba7972cf-44cf-41ce-a936-eeac51582d06	6811811116	1	2610171	\N	2026-11-16 18:18:41+07	2026-11-17 09:13:38.189+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:38.188756+07	fingerprint	\N	\N	\N	\N	\N	\N
c34ab766-778f-41d6-9828-7eff27205096	6811811116	1	2611022	\N	2026-11-16 18:31:58+07	2026-11-17 09:13:38.389+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:38.388882+07	fingerprint	\N	\N	\N	\N	\N	\N
82a79758-b75c-41e2-97fe-ecee2f2f11e2	6811811116	1	2611022	\N	2026-11-16 12:53:00+07	2026-11-17 09:13:33.849+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:33.849157+07	fingerprint	\N	\N	\N	\N	\N	\N
efc569ac-0ee6-4ad4-862c-0a7745212525	6811811116	1	26090201	\N	2026-11-16 12:57:05+07	2026-11-17 09:13:34.05+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:34.049681+07	fingerprint	\N	\N	\N	\N	\N	\N
38a0eb76-7068-4d25-a606-8ba9553823f6	6811811116	1	2611021	\N	2026-11-16 13:16:28+07	2026-11-17 09:13:34.249+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:34.248874+07	fingerprint	\N	\N	\N	\N	\N	\N
b7fa0d7c-45fd-4406-9aa9-86c3640c81db	6811811116	1	2611091	\N	2026-11-16 13:16:44+07	2026-11-17 09:13:34.459+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:34.458731+07	fingerprint	\N	\N	\N	\N	\N	\N
19d4c991-f978-4dbd-b678-062f0b5cb488	6811811116	1	2611165	\N	2026-11-16 13:19:08+07	2026-11-17 09:13:34.669+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:34.669003+07	fingerprint	\N	\N	\N	\N	\N	\N
97b58137-4302-441b-92d8-d65b78a733e2	6811811116	1	26090201	\N	2026-11-16 18:32:23+07	2026-11-17 09:13:38.609+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:38.608667+07	fingerprint	\N	\N	\N	\N	\N	\N
cd14de35-319f-4d4d-9d75-c5e9667dc1e5	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-16 12:03:43+07	2026-11-17 09:13:07.67+07	2026-11-16	lunch_out	t	\N	\N	\N	\N	2026-11-17 09:13:07.669917+07	fingerprint	\N	\N	\N	\N	\N	\N
63561ae0-2944-493d-91ac-aae9b666f701	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-16 12:05:56.038+07	2026-11-16 12:05:56.04+07	2026-11-16	lunch_out	f	duplicate_in_window	\N	\N	\N	2026-11-16 12:05:56.038931+07	app	c8abf0d0-ae61-4aea-99d8-96beb464bd92	7.9257914	98.395442	13.22599983215332	\N	attendance/81c34f06-18d1-45cc-9216-2a5f94e50fab/2026-11-16/40160cab-0ddc-4f08-8ea9-c2c439ea15a7.jpg
1934add7-c266-40e4-b8fe-f2069332f8a5	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-16 12:42:48+07	2026-11-17 09:13:32.219+07	2026-11-16	afternoon_in	t	\N	\N	\N	\N	2026-11-17 09:13:32.218683+07	fingerprint	\N	\N	\N	\N	\N	\N
80fa0218-5781-496b-965e-905126e65257	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-16 17:12:26+07	2026-11-17 09:13:34.869+07	2026-11-16	leave	t	\N	\N	\N	\N	2026-11-17 09:13:34.868838+07	fingerprint	\N	\N	\N	\N	12	\N
e01d72d3-9667-44fe-b6e9-5011c8eb1111	6811811116	1	260817	\N	2026-11-16 17:14:13+07	2026-11-17 09:13:35.089+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:35.088775+07	fingerprint	\N	\N	\N	\N	\N	\N
9eb7271c-16eb-4d4a-80c0-64adcc70fe52	6811811116	1	2611091	\N	2026-11-16 17:16:13+07	2026-11-17 09:13:35.289+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:35.288665+07	fingerprint	\N	\N	\N	\N	\N	\N
65cf1bdf-9a3b-438f-9dc3-aa26da6ced4f	6811811116	1	2610281	\N	2026-11-16 17:35:19+07	2026-11-17 09:13:35.501+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:35.500389+07	fingerprint	\N	\N	\N	\N	\N	\N
77e33c71-0ffe-4ee5-b86c-dd26a2be14e7	6811811116	1	2610171	\N	2026-11-17 07:12:52+07	2026-11-17 09:13:38.809+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:38.808629+07	fingerprint	\N	\N	\N	\N	\N	\N
47bc6631-0eed-4a09-8c68-010eb6df8589	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-16 17:36:19+07	2026-11-17 09:13:35.709+07	2026-11-16	leave	t	\N	\N	\N	\N	2026-11-17 09:13:35.708743+07	fingerprint	\N	\N	\N	\N	36	\N
5a352027-bd6f-4e3a-ac00-4faa97a2a0a0	6811811116	1	2611101	\N	2026-11-16 17:36:55+07	2026-11-17 09:13:35.929+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:35.92877+07	fingerprint	\N	\N	\N	\N	\N	\N
f516e5f6-9d49-4188-9996-856632f2a2f5	6811811116	1	2611162	\N	2026-11-16 17:37:41+07	2026-11-17 09:13:36.129+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:36.128931+07	fingerprint	\N	\N	\N	\N	\N	\N
abd6e3a6-fff4-4ab4-b395-82c231432001	6811811116	1	2611163	\N	2026-11-16 17:38:00+07	2026-11-17 09:13:36.329+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:36.328823+07	fingerprint	\N	\N	\N	\N	\N	\N
555fd4bc-f6f1-4c4f-9a4d-36d0090032c1	6811811116	1	2611161	\N	2026-11-16 17:38:13+07	2026-11-17 09:13:36.539+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:36.538855+07	fingerprint	\N	\N	\N	\N	\N	\N
1acb5e42-37b0-42c4-bea0-069e9d7c46db	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-16 12:45:42+07	2026-11-17 09:13:33.639+07	2026-11-16	afternoon_in	t	\N	\N	\N	\N	2026-11-17 09:13:33.638826+07	fingerprint	\N	\N	\N	\N	\N	\N
b98536df-4ad4-470e-9761-77132d232b04	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-16 17:46:10+07	2026-11-17 09:13:36.739+07	2026-11-16	leave	t	\N	\N	\N	\N	2026-11-17 09:13:36.739137+07	fingerprint	\N	\N	\N	\N	46	\N
2ec49c73-ad0f-4d11-9bd5-72c176bbc033	6811811116	1	2611165	\N	2026-11-16 17:59:08+07	2026-11-17 09:13:36.95+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:36.949452+07	fingerprint	\N	\N	\N	\N	\N	\N
70643613-89fd-4ee0-a52f-beaaa9ca9030	6811811116	1	2611021	\N	2026-11-16 17:59:44+07	2026-11-17 09:13:37.15+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:37.1494+07	fingerprint	\N	\N	\N	\N	\N	\N
003c691a-4547-4347-8899-052ef2a496dd	6811811116	1	506001	\N	2026-11-16 18:14:10+07	2026-11-17 09:13:37.35+07	2026-11-16	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:37.349666+07	fingerprint	\N	\N	\N	\N	\N	\N
fad617f8-72af-44c3-8725-2b062d698feb	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-17 07:24:21+07	2026-11-17 09:13:39.019+07	2026-11-17	morning_in	t	\N	\N	\N	\N	2026-11-17 09:13:39.018561+07	fingerprint	\N	\N	\N	\N	\N	\N
686f882b-0474-4de2-95d5-e7a930eaabfd	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-16 12:45:02+07	2026-11-17 09:13:33.028+07	2026-11-16	afternoon_in	t	\N	\N	\N	\N	2026-11-17 09:13:33.028074+07	fingerprint	\N	\N	\N	\N	\N	\N
5d1b9813-4d07-40d6-936a-50b966faab36	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-16 18:16:47+07	2026-11-17 09:13:37.559+07	2026-11-16	leave	t	\N	\N	\N	\N	2026-11-17 09:13:37.558588+07	fingerprint	\N	\N	\N	\N	76	\N
1db5b56e-367a-4202-abea-4a56ab60902e	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-17 07:50:24+07	2026-11-17 09:13:42.459+07	2026-11-17	morning_in	t	\N	\N	\N	\N	2026-11-17 09:13:42.458625+07	fingerprint	\N	\N	\N	\N	\N	\N
d29424ca-0480-4587-8ebf-83964d6a6b50	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-17 07:31:18+07	2026-11-17 09:13:39.219+07	2026-11-17	morning_in	t	\N	\N	\N	\N	2026-11-17 09:13:39.219111+07	fingerprint	\N	\N	\N	\N	\N	\N
11f38439-b0a3-4899-9f5a-5cbe09940c7c	6811811116	1	2611021	\N	2026-11-17 07:45:11+07	2026-11-17 09:13:40.679+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:40.67845+07	fingerprint	\N	\N	\N	\N	\N	\N
ca6f1be3-7fa4-45ba-adb8-58c280855c06	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-17 07:45:02+07	2026-11-17 09:13:40.459+07	2026-11-17	morning_in	t	\N	\N	\N	\N	2026-11-17 09:13:40.458856+07	fingerprint	\N	\N	\N	\N	\N	\N
5ec7428a-d48d-4b1a-8b3e-9bd67b2cd26e	6811811116	1	2611164	\N	2026-11-17 07:33:42+07	2026-11-17 09:13:39.419+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:39.418561+07	fingerprint	\N	\N	\N	\N	\N	\N
47233e2b-54f3-465b-8c91-37fdde92ffce	6811811116	1	2611165	\N	2026-11-17 07:35:18+07	2026-11-17 09:13:39.631+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:39.631029+07	fingerprint	\N	\N	\N	\N	\N	\N
88369165-ff5b-4fef-b153-d2ec9dac82a7	6811811116	1	2611162	\N	2026-11-17 07:43:37+07	2026-11-17 09:13:39.839+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:39.839074+07	fingerprint	\N	\N	\N	\N	\N	\N
5133cf71-d779-4440-be07-2a072d4182a0	6811811116	1	2611163	\N	2026-11-17 07:44:33+07	2026-11-17 09:13:40.059+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:40.058969+07	fingerprint	\N	\N	\N	\N	\N	\N
25beaa5d-857d-440a-af6b-9c62c762d585	6811811116	1	2611161	\N	2026-11-17 07:44:46+07	2026-11-17 09:13:40.259+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:40.258961+07	fingerprint	\N	\N	\N	\N	\N	\N
71e4b829-f707-4f84-9f61-69c943455799	6811811116	1	2611091	\N	2026-11-17 07:45:19+07	2026-11-17 09:13:40.889+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:40.889028+07	fingerprint	\N	\N	\N	\N	\N	\N
3df4e214-7290-485b-bbe5-ab1688075945	6811811116	1	2610281	\N	2026-11-17 07:46:19+07	2026-11-17 09:13:41.509+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:41.508347+07	fingerprint	\N	\N	\N	\N	\N	\N
bba8c7dc-9fa6-482f-a4df-0f2e6b6d6b75	6811811116	1	2611101	\N	2026-11-17 07:45:45+07	2026-11-17 09:13:41.299+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:41.298907+07	fingerprint	\N	\N	\N	\N	\N	\N
d92bd4dc-f70e-4e20-b9ca-44ffde10631a	6811811116	1	26090201	\N	2026-11-17 07:47:54+07	2026-11-17 09:13:42.032+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:42.031443+07	fingerprint	\N	\N	\N	\N	\N	\N
a4472e2e-19b4-4008-bccf-7752f9982ebd	6811811116	1	260817	\N	2026-11-17 07:50:01+07	2026-11-17 09:13:42.239+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:42.238586+07	fingerprint	\N	\N	\N	\N	\N	\N
3fc0a4b5-62e1-4dcb-8818-e94a7aa6190c	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-17 07:45:33+07	2026-11-17 09:13:41.089+07	2026-11-17	morning_in	t	\N	\N	\N	\N	2026-11-17 09:13:41.088599+07	fingerprint	\N	\N	\N	\N	\N	\N
39874376-3cf3-474a-b94c-3edeccc739fd	6811811116	1	506001	\N	2026-11-17 07:50:52+07	2026-11-17 09:13:42.669+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 09:13:42.668834+07	fingerprint	\N	\N	\N	\N	\N	\N
36f4c1e2-1a31-4df1-a4f1-06a2ce414b30	6811811116	1	260817	\N	2026-11-17 10:03:27+07	2026-11-17 10:03:54.34+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 10:03:54.33605+07	fingerprint	\N	\N	\N	\N	\N	\N
18e4915b-caa7-4b21-b4fb-155077c446a5	6811811116	1	260817	\N	2026-11-17 10:19:14+07	2026-11-17 10:19:41.241+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 10:19:41.237101+07	fingerprint	\N	\N	\N	\N	\N	\N
48a62248-5737-44da-9e95-3b6b4a36cbb0	6811811116	1	260817	\N	2026-11-17 12:05:06+07	2026-11-17 12:05:33.779+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:05:33.774761+07	fingerprint	\N	\N	\N	\N	\N	\N
d17cbd12-079a-429b-9185-eef6a12232ef	6811811116	1	2611091	\N	2026-11-17 12:05:38+07	2026-11-17 12:06:05.292+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:06:05.288532+07	fingerprint	\N	\N	\N	\N	\N	\N
477274d4-d4cb-4260-a98e-d7955e3e77a9	6811811116	1	2611021	\N	2026-11-17 12:05:47+07	2026-11-17 12:06:14.742+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:06:14.742117+07	fingerprint	\N	\N	\N	\N	\N	\N
7ef23ca0-039f-4e8d-949e-33735d15fef3	6811811116	1	2611161	\N	2026-11-17 12:06:43+07	2026-11-17 12:07:10.223+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:07:10.218547+07	fingerprint	\N	\N	\N	\N	\N	\N
266d5d2d-6f1b-41e7-8b87-2b5379b38dc8	6811811116	1	2611162	\N	2026-11-17 12:06:58+07	2026-11-17 12:07:25.767+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:07:25.763747+07	fingerprint	\N	\N	\N	\N	\N	\N
efd1318e-a0b9-4bf3-aa9d-864014173157	6811811116	1	2611163	\N	2026-11-17 12:07:12+07	2026-11-17 12:07:39.759+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:07:39.75644+07	fingerprint	\N	\N	\N	\N	\N	\N
be58adf7-f883-47ac-8ab0-a436cd473301	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-17 17:41:46+07	2026-11-18 07:32:00.022+07	2026-11-17	leave	t	\N	\N	\N	\N	2026-11-18 07:32:00.021646+07	fingerprint	\N	\N	\N	\N	41	\N
de102730-5cdd-45e5-ad5e-6a0e349a1dbc	6811811116	1	2610171	\N	2026-11-17 17:51:51+07	2026-11-18 07:32:00.243+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:00.243079+07	fingerprint	\N	\N	\N	\N	\N	\N
fbc0ab77-530c-4b5f-baf5-031d09020a62	6811811116	1	26090201	\N	2026-11-17 12:22:55+07	2026-11-17 12:23:22.87+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:23:22.866772+07	fingerprint	\N	\N	\N	\N	\N	\N
eba5bbd9-7267-4be2-b5ad-ee7dc38bd13e	6811811116	1	2611165	\N	2026-11-17 18:09:58+07	2026-11-18 07:32:00.452+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:00.451997+07	fingerprint	\N	\N	\N	\N	\N	\N
80e48d09-d700-48c6-8eef-fedc6ccd5737	6811811116	1	506001	\N	2026-11-17 12:25:35+07	2026-11-17 12:26:02.926+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:26:02.926288+07	fingerprint	\N	\N	\N	\N	\N	\N
7b77f8f6-a252-401d-8cb8-929c0f9d3c48	6811811116	1	2611161	\N	2026-11-17 12:42:45+07	2026-11-17 12:43:12.208+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:43:12.204435+07	fingerprint	\N	\N	\N	\N	\N	\N
759b6d25-4b30-4fa3-94cb-b2afad65b669	6811811116	1	2611162	\N	2026-11-17 12:42:54+07	2026-11-17 12:43:21.756+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:43:21.755691+07	fingerprint	\N	\N	\N	\N	\N	\N
6838fa73-08a4-4188-8a47-a0f22811ecd2	6811811116	1	2611163	\N	2026-11-17 12:43:03+07	2026-11-17 12:43:30.315+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 12:43:30.315604+07	fingerprint	\N	\N	\N	\N	\N	\N
e3afa2a4-516f-4e48-b578-e37efb1830e9	6811811116	1	26090201	\N	2026-11-17 13:01:23+07	2026-11-17 13:01:50.896+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 13:01:50.891752+07	fingerprint	\N	\N	\N	\N	\N	\N
cf1ba527-229e-4613-beb5-960837dd3f84	6811811116	1	2611091	\N	2026-11-17 13:05:13+07	2026-11-17 13:05:40.82+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 13:05:40.815646+07	fingerprint	\N	\N	\N	\N	\N	\N
cc02e7ea-b34d-4057-a925-12c21a5cc1f9	6811811116	1	2611021	\N	2026-11-17 13:08:13+07	2026-11-17 13:08:40.584+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 13:08:40.580436+07	fingerprint	\N	\N	\N	\N	\N	\N
2c386354-122a-454b-a194-f2baa5f70b63	6811811116	1	260817	\N	2026-11-17 13:09:12+07	2026-11-17 13:09:39.915+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 13:09:39.911776+07	fingerprint	\N	\N	\N	\N	\N	\N
f1f477bd-6d3a-429e-8373-9ee98d092efe	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-17 12:11:56+07	2026-11-17 12:12:23.935+07	2026-11-17	lunch_out	t	\N	\N	\N	\N	2026-11-17 12:12:23.931784+07	fingerprint	\N	\N	\N	\N	\N	\N
ce02b5ce-e15d-4e5d-875a-f3d54c276d63	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-17 13:10:17+07	2026-11-17 13:10:45.204+07	2026-11-17	afternoon_in	t	\N	\N	10	\N	2026-11-17 13:10:45.200376+07	fingerprint	\N	\N	\N	\N	\N	\N
c85fc492-0e5b-4577-9e51-95f01d070715	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-17 12:25:28+07	2026-11-17 12:25:55.469+07	2026-11-17	lunch_out	t	\N	\N	\N	\N	2026-11-17 12:25:55.464921+07	fingerprint	\N	\N	\N	\N	\N	\N
b2e007bd-1ba7-4cb3-bebd-9cc0da536bc1	6811811116	1	2611165	\N	2026-11-18 07:27:25+07	2026-11-18 07:32:02.532+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:02.531524+07	fingerprint	\N	\N	\N	\N	\N	\N
315f819b-8905-4fb5-8318-7e7402257b3e	6811811116	1	506001	\N	2026-11-17 13:11:03+07	2026-11-17 13:11:30.723+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 13:11:30.71933+07	fingerprint	\N	\N	\N	\N	\N	\N
e4a54bb4-020a-47d5-adad-6265386fbe05	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-17 13:10:30+07	2026-11-17 13:10:57.692+07	2026-11-17	afternoon_in	t	\N	\N	10	\N	2026-11-17 13:10:57.687992+07	fingerprint	\N	\N	\N	\N	\N	\N
c9e36cfd-3c86-4dce-9958-c720c3bc7623	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-17 17:00:15+07	2026-11-17 17:00:43.44+07	2026-11-17	leave	t	\N	\N	\N	\N	2026-11-17 17:00:43.436109+07	fingerprint	\N	\N	\N	\N	\N	\N
5761d09a-c8f4-4f1c-b8cf-f1f10c067b6a	6811811116	1	2611164	\N	2026-11-17 17:12:37+07	2026-11-17 17:13:04.782+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 17:13:04.779213+07	fingerprint	\N	\N	\N	\N	\N	\N
ce5e425a-6358-4eb0-9827-fabab8844ce0	6811811116	1	26090201	\N	2026-11-17 17:14:25+07	2026-11-17 17:14:53.062+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 17:14:53.058718+07	fingerprint	\N	\N	\N	\N	\N	\N
2cb3d3d8-ecd2-4178-9745-715e72be6332	6811811116	1	2610281	\N	2026-11-17 17:22:13+07	2026-11-17 17:22:41.692+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-17 17:22:41.6892+07	fingerprint	\N	\N	\N	\N	\N	\N
860f4d77-96c2-456e-9803-f061abb4b0cc	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-17 19:19:14+07	2026-11-18 07:32:00.652+07	2026-11-17	leave	t	\N	\N	\N	\N	2026-11-18 07:32:00.651451+07	fingerprint	\N	\N	\N	\N	139	\N
83d8235e-c633-4517-833b-df9f3768591b	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-17 17:22:52+07	2026-11-17 17:23:19.902+07	2026-11-17	leave	t	\N	\N	\N	\N	2026-11-17 17:23:19.898867+07	fingerprint	\N	\N	\N	\N	22	\N
b56f1f5b-a0bb-4fe4-a0fe-e5e42d499d43	6811811116	1	2611091	\N	2026-11-17 17:30:47+07	2026-11-18 07:31:58.752+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:31:58.684223+07	fingerprint	\N	\N	\N	\N	\N	\N
190430ea-a140-49d4-88b8-cfd9ffa68bdd	6811811116	1	2611021	\N	2026-11-17 17:31:13+07	2026-11-18 07:31:58.993+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:31:58.991966+07	fingerprint	\N	\N	\N	\N	\N	\N
04753d2c-842e-467b-bb92-0f91daee52b4	6811811116	1	2611101	\N	2026-11-17 17:33:09+07	2026-11-18 07:31:59.192+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:31:59.191666+07	fingerprint	\N	\N	\N	\N	\N	\N
b105faa1-03ae-4424-9b0b-9a0a1bbd4fbe	6811811116	1	2611161	\N	2026-11-17 17:40:41+07	2026-11-18 07:31:59.402+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:31:59.401693+07	fingerprint	\N	\N	\N	\N	\N	\N
003dce03-16c7-4eb5-bc92-a13512034b31	6811811116	1	2611162	\N	2026-11-17 17:40:50+07	2026-11-18 07:31:59.612+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:31:59.611524+07	fingerprint	\N	\N	\N	\N	\N	\N
9f95b307-e7e5-446b-8590-ea6584c5e160	6811811116	1	2611163	\N	2026-11-17 17:41:02+07	2026-11-18 07:31:59.822+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:31:59.821731+07	fingerprint	\N	\N	\N	\N	\N	\N
5f41d0cc-90de-46c5-b629-97f830d7c865	6811811116	1	2611161	\N	2026-11-18 07:25:28+07	2026-11-18 07:32:01.912+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:01.91138+07	fingerprint	\N	\N	\N	\N	\N	\N
322f5bc7-ea4d-49d4-bc96-e564d3b4eb26	6811811116	1	260817	\N	2026-11-17 19:19:26+07	2026-11-18 07:32:00.862+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:00.861464+07	fingerprint	\N	\N	\N	\N	\N	\N
acb2b3c6-34a6-4d46-8398-3a45033fb296	6811811116	1	506001	\N	2026-11-17 19:26:56+07	2026-11-18 07:32:01.062+07	2026-11-17	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:01.061177+07	fingerprint	\N	\N	\N	\N	\N	\N
d7e82270-fbd4-4fa6-95c8-4bdbc3db332e	6811811116	1	2610171	\N	2026-11-18 06:50:46+07	2026-11-18 07:32:01.282+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:01.281965+07	fingerprint	\N	\N	\N	\N	\N	\N
f93b46bd-63fc-4e38-b415-17b3379cf851	6811811116	1	2611164	\N	2026-11-18 07:34:51+07	2026-11-18 07:35:20.033+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:35:20.027861+07	fingerprint	\N	\N	\N	\N	\N	\N
8e06d4ee-8ba9-46fe-af43-aab5dc24e5fa	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-18 07:10:49+07	2026-11-18 07:32:01.702+07	2026-11-18	morning_in	t	\N	\N	\N	\N	2026-11-18 07:32:01.701137+07	fingerprint	\N	\N	\N	\N	\N	\N
ac9a4519-5633-4993-bd9b-5f389bd4b0ef	6811811116	1	2611162	\N	2026-11-18 07:25:40+07	2026-11-18 07:32:02.111+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:02.11115+07	fingerprint	\N	\N	\N	\N	\N	\N
cd1d7ca3-9f8e-4941-beef-dcdd6245c267	6811811116	1	2611163	\N	2026-11-18 07:27:04+07	2026-11-18 07:32:02.321+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:32:02.32115+07	fingerprint	\N	\N	\N	\N	\N	\N
b23b661a-ecee-407a-8abd-7429b2067244	6811811116	1	2611101	\N	2026-11-18 07:45:05+07	2026-11-18 07:45:34.999+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:45:34.959444+07	fingerprint	\N	\N	\N	\N	\N	\N
a8fe2bbf-c253-4f9a-9d37-d180661b228d	6811811116	1	2610281	\N	2026-11-18 07:45:23+07	2026-11-18 07:45:52.438+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:45:52.433847+07	fingerprint	\N	\N	\N	\N	\N	\N
7998d056-4cf4-474e-9a96-bc4aa0f0572c	6811811116	1	2611022	\N	2026-11-18 07:45:29+07	2026-11-18 07:45:58.254+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:45:58.253571+07	fingerprint	\N	\N	\N	\N	\N	\N
e316623d-af59-4eff-a071-dc95c84f1f0c	6811811116	1	26090201	\N	2026-11-18 07:46:39+07	2026-11-18 07:47:08.247+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:47:08.243144+07	fingerprint	\N	\N	\N	\N	\N	\N
56c0a71d-2c87-4b37-ad6f-9373e3535f16	6811811116	1	260817	\N	2026-11-18 07:47:17+07	2026-11-18 07:47:46.479+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:47:46.476149+07	fingerprint	\N	\N	\N	\N	\N	\N
c0f1902d-3226-42bc-806a-52ea6f5c14a2	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-18 07:08:01+07	2026-11-18 07:32:01.492+07	2026-11-18	morning_in	t	\N	\N	\N	\N	2026-11-18 07:32:01.491762+07	fingerprint	\N	\N	\N	\N	\N	\N
301d0f72-aca2-45b0-b323-5d892c906f1b	6811811116	1	2611091	\N	2026-11-18 07:49:05+07	2026-11-18 07:49:34.038+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:49:34.03353+07	fingerprint	\N	\N	\N	\N	\N	\N
5d2f4a0d-f0c1-4478-849d-a9d08af93db1	6811811116	1	2611021	\N	2026-11-18 07:49:21+07	2026-11-18 07:49:50.482+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:49:50.478836+07	fingerprint	\N	\N	\N	\N	\N	\N
c230bdac-8b22-4323-9440-272444e634c6	6811811116	1	506001	\N	2026-11-18 07:49:34+07	2026-11-18 07:50:03.717+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-18 07:50:03.713918+07	fingerprint	\N	\N	\N	\N	\N	\N
1c73f590-92ad-4be7-bf31-f4e1b3dd6374	6811811116	1	2611021	\N	2026-11-18 17:33:43+07	2026-11-19 15:45:26.184+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:26.183777+07	fingerprint	\N	\N	\N	\N	\N	\N
38012829-8eb7-4b85-9018-d458f54c3ad4	6811811116	1	2611164	\N	2026-11-18 17:35:45+07	2026-11-19 15:45:26.394+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:26.393827+07	fingerprint	\N	\N	\N	\N	\N	\N
42717860-ae9c-4523-bcb7-a4f50152d7a9	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-18 07:51:53+07	2026-11-18 07:52:21.921+07	2026-11-18	morning_in	t	\N	\N	\N	\N	2026-11-18 07:52:21.917446+07	fingerprint	\N	\N	\N	\N	\N	\N
6fa56f14-f550-4142-8888-dca4eba14aff	6811811116	1	2611022	\N	2026-11-18 10:00:46+07	2026-11-19 15:45:18.123+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:18.118376+07	fingerprint	\N	\N	\N	\N	\N	\N
947ad3f2-7dcc-4643-a32d-7364611dda3f	6811811116	1	260817	\N	2026-11-18 10:01:50+07	2026-11-19 15:45:18.334+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:18.333984+07	fingerprint	\N	\N	\N	\N	\N	\N
a1cc7b6f-01f4-4e90-90ca-163155041489	6811811116	1	2611091	\N	2026-11-18 10:02:23+07	2026-11-19 15:45:18.535+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:18.534227+07	fingerprint	\N	\N	\N	\N	\N	\N
b9d60a22-788b-4318-a733-5479dfae4727	6811811116	1	2611021	\N	2026-11-18 10:02:33+07	2026-11-19 15:45:18.745+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:18.744255+07	fingerprint	\N	\N	\N	\N	\N	\N
ae7f9daa-a0aa-48d2-9643-de808e1a6bcf	6811811116	1	26090201	\N	2026-11-18 10:07:15+07	2026-11-19 15:45:18.955+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:18.954405+07	fingerprint	\N	\N	\N	\N	\N	\N
3bff5ce2-0b0b-4f0a-bf3a-e948a58deb17	6811811116	1	2611022	\N	2026-11-18 10:18:15+07	2026-11-19 15:45:19.155+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:19.154319+07	fingerprint	\N	\N	\N	\N	\N	\N
87a1925a-771f-4921-9c79-2d2468f7ad64	6811811116	1	2611091	\N	2026-11-18 10:18:35+07	2026-11-19 15:45:19.355+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:19.354338+07	fingerprint	\N	\N	\N	\N	\N	\N
0b0ba1dd-2eda-4440-925d-0324fb734d5d	6811811116	1	260817	\N	2026-11-18 10:18:43+07	2026-11-19 15:45:19.555+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:19.554094+07	fingerprint	\N	\N	\N	\N	\N	\N
0ed74834-a249-4756-82a6-851a255af213	6811811116	1	2611021	\N	2026-11-18 10:19:02+07	2026-11-19 15:45:19.765+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:19.764121+07	fingerprint	\N	\N	\N	\N	\N	\N
15f103e4-1ab2-4ed1-88b7-b34184ade5c7	6811811116	1	26090201	\N	2026-11-18 10:21:07+07	2026-11-19 15:45:19.975+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:19.974796+07	fingerprint	\N	\N	\N	\N	\N	\N
af79e0a7-7efd-4c3b-a9f4-0c70731b24bb	6811811116	1	2611091	\N	2026-11-18 12:00:56+07	2026-11-19 15:45:20.184+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:20.184061+07	fingerprint	\N	\N	\N	\N	\N	\N
48e586d7-62af-4669-8c0e-7912861a078b	6811811116	1	260817	\N	2026-11-18 12:01:53+07	2026-11-19 15:45:20.385+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:20.384189+07	fingerprint	\N	\N	\N	\N	\N	\N
ba75ab39-7b44-4762-acc7-cb335fbbf0d4	6811811116	1	2611021	\N	2026-11-18 12:01:58+07	2026-11-19 15:45:20.585+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:20.584219+07	fingerprint	\N	\N	\N	\N	\N	\N
20f74bc8-55cb-4dda-8ff6-a08691fedb50	6811811116	1	2611163	\N	2026-11-18 12:04:51+07	2026-11-19 15:45:20.795+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:20.794264+07	fingerprint	\N	\N	\N	\N	\N	\N
dbdc0671-bec6-43d6-9f80-587fe05d18a9	6811811116	1	2611162	\N	2026-11-18 12:05:06+07	2026-11-19 15:45:21.005+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:21.003983+07	fingerprint	\N	\N	\N	\N	\N	\N
e9f599f4-ab54-41c4-ae41-d8ab4ad88997	6811811116	1	2611161	\N	2026-11-18 12:05:21+07	2026-11-19 15:45:21.204+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:21.204013+07	fingerprint	\N	\N	\N	\N	\N	\N
04b5f5a2-05a9-4368-85db-2221fb26477f	6811811116	1	26090201	\N	2026-11-18 12:11:05+07	2026-11-19 15:45:21.404+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:21.404163+07	fingerprint	\N	\N	\N	\N	\N	\N
35911ea5-63ca-4d05-a121-839a756afbcc	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-18 08:06:39+07	2026-11-18 08:07:08.568+07	2026-11-18	morning_in	t	\N	\N	6	\N	2026-11-18 08:07:08.562736+07	fingerprint	\N	\N	\N	\N	\N	\N
d1cfb0f9-15c3-493f-add4-48b07f25fe16	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-18 17:00:10+07	2026-11-19 15:45:24.944+07	2026-11-18	leave	t	\N	\N	\N	\N	2026-11-19 15:45:24.944024+07	fingerprint	\N	\N	\N	\N	\N	\N
919ba72c-a90a-4346-86c9-952fec68f6d4	6811811116	1	2610281	\N	2026-11-18 17:06:11+07	2026-11-19 15:45:25.154+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:25.153901+07	fingerprint	\N	\N	\N	\N	\N	\N
83fbc1d9-2041-4210-ba97-33b11b9cdd89	6811811116	1	506001	\N	2026-11-18 12:23:39+07	2026-11-19 15:45:21.835+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:21.834747+07	fingerprint	\N	\N	\N	\N	\N	\N
f20edbf1-3fc2-4b5f-8bb1-a3283ada7119	6811811116	1	2611163	\N	2026-11-18 12:40:59+07	2026-11-19 15:45:22.044+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:22.043957+07	fingerprint	\N	\N	\N	\N	\N	\N
7b5e14aa-d45a-4b16-a5a3-ae4436213c67	6811811116	1	2611162	\N	2026-11-18 12:41:07+07	2026-11-19 15:45:22.254+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:22.253586+07	fingerprint	\N	\N	\N	\N	\N	\N
6283147d-1064-4658-915a-3c8e8b075d70	6811811116	1	2611161	\N	2026-11-18 12:41:18+07	2026-11-19 15:45:22.454+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:22.453986+07	fingerprint	\N	\N	\N	\N	\N	\N
cf064d5a-ec31-4c1e-808d-d845bf7b3d46	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-18 12:23:28+07	2026-11-19 15:45:21.614+07	2026-11-18	lunch_out	t	\N	\N	\N	\N	2026-11-19 15:45:21.614066+07	fingerprint	\N	\N	\N	\N	\N	\N
2baa5900-d1b9-49ee-aac9-fd4db924d1d2	6811811116	1	2611101	\N	2026-11-18 17:36:00+07	2026-11-19 15:45:26.605+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:26.604355+07	fingerprint	\N	\N	\N	\N	\N	\N
11ea5702-74ca-475b-8cd9-d3433919cdab	6811811116	1	2611022	\N	2026-11-18 12:41:52+07	2026-11-19 15:45:22.864+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:22.863988+07	fingerprint	\N	\N	\N	\N	\N	\N
1a2d0bc0-789b-41bb-98b0-96896a1a7eb1	6811811116	1	260817	\N	2026-11-18 12:54:56+07	2026-11-19 15:45:23.085+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:23.084121+07	fingerprint	\N	\N	\N	\N	\N	\N
4ffe4a2f-b9c6-4164-b65f-059479afe457	6811811116	1	2611091	\N	2026-11-18 12:55:06+07	2026-11-19 15:45:23.285+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:23.284411+07	fingerprint	\N	\N	\N	\N	\N	\N
2c5c6976-8acc-4d09-8b36-a726b3a08a61	6811811116	1	2611021	\N	2026-11-18 12:55:51+07	2026-11-19 15:45:23.485+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:23.484056+07	fingerprint	\N	\N	\N	\N	\N	\N
55497875-102c-4937-a03e-1e806f1cbf55	6811811116	1	2611022	\N	2026-11-18 13:05:31+07	2026-11-19 15:45:23.694+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:23.69408+07	fingerprint	\N	\N	\N	\N	\N	\N
a97aec8a-2480-470d-b71d-7d8a88f8bcb6	6811811116	1	26090201	\N	2026-11-18 13:10:10+07	2026-11-19 15:45:23.905+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:23.904345+07	fingerprint	\N	\N	\N	\N	\N	\N
b14fa118-3ab9-4177-a27c-cd01859b8112	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-18 17:12:35+07	2026-11-19 15:45:25.355+07	2026-11-18	leave	t	\N	\N	\N	\N	2026-11-19 15:45:25.35418+07	fingerprint	\N	\N	\N	\N	12	\N
3cd98829-c7ea-43d2-b5a8-8747410ab96f	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-18 13:18:52+07	2026-11-19 15:45:24.114+07	2026-11-18	afternoon_in	t	\N	\N	18	\N	2026-11-19 15:45:24.113919+07	fingerprint	\N	\N	\N	\N	\N	\N
d05b30c6-a217-458a-b7fc-ae8318639e1a	6811811116	1	2611022	\N	2026-11-18 15:02:18+07	2026-11-19 15:45:24.534+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:24.534012+07	fingerprint	\N	\N	\N	\N	\N	\N
c49b80b6-5637-41ce-be77-4825242471e9	6811811116	1	2611022	\N	2026-11-18 15:19:45+07	2026-11-19 15:45:24.734+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:24.733962+07	fingerprint	\N	\N	\N	\N	\N	\N
0a454d7e-9bce-417f-9a39-bed1496d13a6	6811811116	1	2611091	\N	2026-11-18 17:14:38+07	2026-11-19 15:45:25.554+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:25.55396+07	fingerprint	\N	\N	\N	\N	\N	\N
8efb0b8b-fbef-446c-b64d-dec67b806f1e	6811811116	1	260817	\N	2026-11-18 17:19:23+07	2026-11-19 15:45:25.755+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:25.754196+07	fingerprint	\N	\N	\N	\N	\N	\N
16748626-70ab-4b64-a9fd-d1d4a464261d	6811811116	1	2611165	\N	2026-11-18 17:24:09+07	2026-11-19 15:45:25.964+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:25.963957+07	fingerprint	\N	\N	\N	\N	\N	\N
00174252-5da5-4830-9e41-0b930f37d00f	6811811116	1	2611022	\N	2026-11-18 17:48:15+07	2026-11-19 15:45:26.814+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:26.813986+07	fingerprint	\N	\N	\N	\N	\N	\N
3af66c58-ac9c-4153-84dc-51efec18beda	6811811116	1	26090201	\N	2026-11-18 17:49:13+07	2026-11-19 15:45:27.035+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:27.034533+07	fingerprint	\N	\N	\N	\N	\N	\N
14342c2e-7ba5-4ee1-bf2f-f36ff10837b5	6811811116	1	2611161	\N	2026-11-18 18:00:05+07	2026-11-19 15:45:27.244+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:27.243844+07	fingerprint	\N	\N	\N	\N	\N	\N
b5d9704f-b73b-45eb-b250-c962ddbb8251	6811811116	1	2611162	\N	2026-11-18 18:00:13+07	2026-11-19 15:45:27.444+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:27.44376+07	fingerprint	\N	\N	\N	\N	\N	\N
fb3ab449-ca7b-466f-82a9-2e83ad67d566	6811811116	1	2611163	\N	2026-11-18 18:00:21+07	2026-11-19 15:45:27.644+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:27.643942+07	fingerprint	\N	\N	\N	\N	\N	\N
aa1eeb4d-6b97-4eac-83d5-231391d5cf55	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-18 07:48:37+07	2026-11-18 07:49:06.156+07	2026-11-18	morning_in	t	\N	\N	\N	\N	2026-11-18 07:49:06.152015+07	fingerprint	\N	\N	\N	\N	\N	\N
487cd4f5-32b3-4323-8246-c69e695dac68	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-18 12:41:36+07	2026-11-19 15:45:22.654+07	2026-11-18	afternoon_in	t	\N	\N	\N	\N	2026-11-19 15:45:22.653835+07	fingerprint	\N	\N	\N	\N	\N	\N
8fe2fc4b-322f-4b1a-a144-e5a7b4107569	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-18 13:27:33+07	2026-11-19 15:45:24.325+07	2026-11-18	afternoon_in	f	duplicate_in_window	\N	\N	\N	2026-11-19 15:45:24.324904+07	fingerprint	\N	\N	\N	\N	\N	\N
92d999e6-0d29-41ab-b355-42794c52a29c	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-18 18:03:15+07	2026-11-19 15:45:27.844+07	2026-11-18	leave	t	\N	\N	\N	\N	2026-11-19 15:45:27.843686+07	fingerprint	\N	\N	\N	\N	63	\N
05f18d66-64cb-41b5-84a3-26acd6b2f891	6811811116	1	506001	\N	2026-11-18 18:13:25+07	2026-11-19 15:45:28.054+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:28.053811+07	fingerprint	\N	\N	\N	\N	\N	\N
f4fdd9fb-1361-48a2-903e-464f197759a6	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-18 18:55:39+07	2026-11-19 15:45:28.264+07	2026-11-18	leave	t	\N	\N	\N	\N	2026-11-19 15:45:28.26384+07	fingerprint	\N	\N	\N	\N	115	\N
46c1b428-fcd0-4083-a8ef-6122c32ea046	6811811116	1	2610171	\N	2026-11-18 18:55:48+07	2026-11-19 15:45:28.484+07	2026-11-18	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:28.48405+07	fingerprint	\N	\N	\N	\N	\N	\N
9b8db32b-89d3-48d4-adb6-df4f2f236bc4	6811811116	1	2611022	\N	2026-11-19 15:24:29+07	2026-11-19 15:45:39.754+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:39.753864+07	fingerprint	\N	\N	\N	\N	\N	\N
c4a1cacb-d41f-4b30-8db9-9f21cbe147bf	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-18 19:08:10+07	2026-11-19 15:45:28.684+07	2026-11-18	leave	t	\N	\N	\N	\N	2026-11-19 15:45:28.68396+07	fingerprint	\N	\N	\N	\N	128	\N
ea77dcde-c81b-4f2c-97d1-b0ef3b9e8010	6811811116	1	2611021	\N	2026-11-19 12:11:49+07	2026-11-19 15:45:37.063+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:37.06213+07	fingerprint	\N	\N	\N	\N	\N	\N
8b02ecf7-65ff-4a3a-aefe-81f9a49053cc	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-19 08:04:06+07	2026-11-19 15:45:32.154+07	2026-11-19	morning_in	t	\N	\N	4	\N	2026-11-19 15:45:32.153731+07	fingerprint	\N	\N	\N	\N	\N	\N
8049b122-a53f-4106-994e-0473b155e172	6811811116	1	2610171	\N	2026-11-19 07:07:20+07	2026-11-19 15:45:29.094+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:29.093733+07	fingerprint	\N	\N	\N	\N	\N	\N
65154693-ceb7-45b4-8934-fb2d7a829c64	6811811116	1	2611161	\N	2026-11-19 07:20:46+07	2026-11-19 15:45:29.304+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:29.304007+07	fingerprint	\N	\N	\N	\N	\N	\N
3d2ec2a9-c607-4d54-867c-f42261cd5a94	6811811116	1	2611162	\N	2026-11-19 07:21:04+07	2026-11-19 15:45:29.504+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:29.504139+07	fingerprint	\N	\N	\N	\N	\N	\N
0ef837fc-53e2-4b26-986c-6e9d36152ac0	6811811116	1	2611163	\N	2026-11-19 07:21:14+07	2026-11-19 15:45:29.704+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:29.703917+07	fingerprint	\N	\N	\N	\N	\N	\N
a61c18d0-67f1-42f1-be51-e9bd9728b5ed	6811811116	1	2611164	\N	2026-11-19 07:29:29+07	2026-11-19 15:45:29.904+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:29.90381+07	fingerprint	\N	\N	\N	\N	\N	\N
bf87d622-1429-4572-bf24-b82e4f53762d	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-19 06:46:12+07	2026-11-19 15:45:28.884+07	2026-11-19	morning_in	t	\N	\N	\N	\N	2026-11-19 15:45:28.883996+07	fingerprint	\N	\N	\N	\N	\N	\N
c535550e-2dff-46ec-a93a-5dbca2ff2f5b	6811811116	1	2611101	\N	2026-11-19 07:35:24+07	2026-11-19 15:45:30.325+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:30.324399+07	fingerprint	\N	\N	\N	\N	\N	\N
109b4c72-d96e-4431-8297-1b92d4200f9f	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-19 07:38:51+07	2026-11-19 15:45:30.534+07	2026-11-19	morning_in	t	\N	\N	\N	\N	2026-11-19 15:45:30.533525+07	fingerprint	\N	\N	\N	\N	\N	\N
4e570d29-728a-451e-a978-32262cc1d99e	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-19 12:22:51+07	2026-11-19 15:45:37.275+07	2026-11-19	lunch_out	t	\N	\N	\N	\N	2026-11-19 15:45:37.27434+07	fingerprint	\N	\N	\N	\N	\N	\N
1600bb01-2f10-494e-ab8e-3fdbba91c010	6811811116	1	2611165	\N	2026-11-19 07:45:56+07	2026-11-19 15:45:30.734+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:30.733803+07	fingerprint	\N	\N	\N	\N	\N	\N
a25580d9-35a5-4cb8-9eb8-c9c5b029be79	6811811116	1	2611091	\N	2026-11-19 07:46:06+07	2026-11-19 15:45:30.934+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:30.933829+07	fingerprint	\N	\N	\N	\N	\N	\N
c994f471-4eea-4eb0-acf4-08ece8ba89db	6811811116	1	260817	\N	2026-11-19 07:46:21+07	2026-11-19 15:45:31.133+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:31.13322+07	fingerprint	\N	\N	\N	\N	\N	\N
05e27b62-0790-4106-ad63-502613298a01	6811811116	1	2611021	\N	2026-11-19 07:46:30+07	2026-11-19 15:45:31.345+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:31.344144+07	fingerprint	\N	\N	\N	\N	\N	\N
17c5c392-a0a4-41bf-8c8e-0614f11c64c4	6811811116	1	506001	\N	2026-11-19 07:48:22+07	2026-11-19 15:45:31.545+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:31.54431+07	fingerprint	\N	\N	\N	\N	\N	\N
f3c44da0-b8a8-40b8-a4e0-9d967ef49f86	6811811116	1	2610281	\N	2026-11-19 07:49:57+07	2026-11-19 15:45:31.744+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:31.743876+07	fingerprint	\N	\N	\N	\N	\N	\N
eb21cbd3-da29-42c0-816c-ff08e8067bfa	6811811116	1	2611022	\N	2026-11-19 07:53:12+07	2026-11-19 15:45:31.944+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:31.944076+07	fingerprint	\N	\N	\N	\N	\N	\N
62cabbff-720d-4b23-a39d-3624521d23c4	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-19 13:05:12+07	2026-11-19 15:45:39.344+07	2026-11-19	afternoon_in	t	\N	\N	5	\N	2026-11-19 15:45:39.343712+07	fingerprint	\N	\N	\N	\N	\N	\N
5ed49804-f106-4455-a8aa-7bf26e37e9b7	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-19 08:18:11+07	2026-11-19 15:45:32.364+07	2026-11-19	morning_in	t	\N	\N	18	\N	2026-11-19 15:45:32.363858+07	fingerprint	\N	\N	\N	\N	\N	\N
a247b86d-8758-4d3c-81ab-375eaca06ea4	6811811116	1	2611163	\N	2026-11-19 12:40:04+07	2026-11-19 15:45:38.094+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:38.093632+07	fingerprint	\N	\N	\N	\N	\N	\N
9e544641-e6a1-4ad0-a452-ae53a27fe8d7	6811811116	1	2611022	\N	2026-11-19 10:09:02+07	2026-11-19 15:45:32.575+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:32.574378+07	fingerprint	\N	\N	\N	\N	\N	\N
65be7dcf-e8a1-46b2-befa-d746cc9f74b2	6811811116	1	260817	\N	2026-11-19 10:20:59+07	2026-11-19 15:45:32.775+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:32.774359+07	fingerprint	\N	\N	\N	\N	\N	\N
72b13d21-c2f8-43be-b8af-d3f7fb529f15	6811811116	1	2611022	\N	2026-11-19 10:31:20+07	2026-11-19 15:45:32.984+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:32.983769+07	fingerprint	\N	\N	\N	\N	\N	\N
e2c41e6f-abf8-4fc5-8c01-f09e3d573ae7	6811811116	1	2611091	\N	2026-11-19 12:06:02+07	2026-11-19 15:45:33.194+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:33.193542+07	fingerprint	\N	\N	\N	\N	\N	\N
192950d1-ff5c-40eb-ac17-6b99f6374507	6811811116	1	2611161	\N	2026-11-19 12:06:25+07	2026-11-19 15:45:33.404+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:33.403809+07	fingerprint	\N	\N	\N	\N	\N	\N
9141d348-bc73-4ab3-8ef8-d464b18eda0b	6811811116	1	2611162	\N	2026-11-19 12:06:34+07	2026-11-19 15:45:33.604+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:33.60378+07	fingerprint	\N	\N	\N	\N	\N	\N
cb3739a7-d81e-48c1-a0f2-0b9c4c8ccf0e	6811811116	1	2611163	\N	2026-11-19 12:06:44+07	2026-11-19 15:45:33.804+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:33.804192+07	fingerprint	\N	\N	\N	\N	\N	\N
ee420d8f-df87-4ae2-adf9-79dae1946cb4	6811811116	1	2611161	\N	2026-11-19 12:40:16+07	2026-11-19 15:45:38.304+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:38.304088+07	fingerprint	\N	\N	\N	\N	\N	\N
35dd597a-35b7-4a00-9659-eeb301142a7f	6811811116	1	506001	\N	2026-11-19 12:24:06+07	2026-11-19 15:45:37.484+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:37.483821+07	fingerprint	\N	\N	\N	\N	\N	\N
c5a8b268-73ca-469c-a9b6-4d3b04135595	6811811116	1	2611162	\N	2026-11-19 12:40:23+07	2026-11-19 15:45:38.504+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:38.503797+07	fingerprint	\N	\N	\N	\N	\N	\N
70ee8b75-072e-4ed8-ac5d-09eb419973d9	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-19 12:31:05+07	2026-11-19 15:45:37.684+07	2026-11-19	afternoon_in	t	\N	\N	\N	\N	2026-11-19 15:45:37.683806+07	fingerprint	\N	\N	\N	\N	\N	\N
b0998579-17e4-44c5-a12f-2d5893533c76	6811811116	1	2611022	\N	2026-11-19 13:00:17+07	2026-11-19 15:45:38.704+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:38.703734+07	fingerprint	\N	\N	\N	\N	\N	\N
af43c0ae-7760-40bb-a942-7963e8197e89	6811811116	1	2611091	\N	2026-11-19 13:00:59+07	2026-11-19 15:45:38.914+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:38.913628+07	fingerprint	\N	\N	\N	\N	\N	\N
e28d89c7-b9cc-4c90-903e-d7aaf6579985	6811811116	1	2611021	\N	2026-11-19 13:02:49+07	2026-11-19 15:45:39.134+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:39.134006+07	fingerprint	\N	\N	\N	\N	\N	\N
850f218e-b668-4a19-b121-61d3e60512a6	6811811116	1	2611022	\N	2026-11-19 15:08:02+07	2026-11-19 15:45:39.554+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 15:45:39.553743+07	fingerprint	\N	\N	\N	\N	\N	\N
4c897978-0664-4ab2-9fc3-2773e225dd9f	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-19 07:35:06+07	2026-11-19 15:45:30.114+07	2026-11-19	morning_in	t	\N	\N	\N	\N	2026-11-19 15:45:30.113881+07	fingerprint	\N	\N	\N	\N	\N	\N
544409da-1c1d-40d5-a571-046df125be58	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-19 17:00:08+07	2026-11-19 17:00:38.825+07	2026-11-19	leave	t	\N	\N	\N	\N	2026-11-19 17:00:38.813003+07	fingerprint	\N	\N	\N	\N	\N	\N
279cd61a-96c8-43ec-be41-3001fcd2d909	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-19 12:09:20+07	2026-11-19 15:45:34.004+07	2026-11-19	lunch_out	t	\N	\N	\N	\N	2026-11-19 15:45:34.003717+07	fingerprint	\N	\N	\N	\N	\N	\N
eb1b27dd-037d-4056-a3fa-be81b4080a13	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-19 12:38:10+07	2026-11-19 15:45:37.884+07	2026-11-19	afternoon_in	t	\N	\N	\N	\N	2026-11-19 15:45:37.88387+07	fingerprint	\N	\N	\N	\N	\N	\N
ea942dc2-ac1d-40dd-9422-945a18759a04	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-19 17:07:23+07	2026-11-19 17:07:53.602+07	2026-11-19	leave	t	\N	\N	\N	\N	2026-11-19 17:07:53.597091+07	fingerprint	\N	\N	\N	\N	7	\N
edbe2670-45bc-4b8e-b363-47c2a704b894	6811811116	1	2610281	\N	2026-11-20 07:50:06+07	2026-11-20 07:50:38.602+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:50:38.598591+07	fingerprint	\N	\N	\N	\N	\N	\N
b6eb9176-7e54-4d0e-a2ac-064ec81a75e3	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-19 17:11:31+07	2026-11-19 17:12:02.245+07	2026-11-19	leave	t	\N	\N	\N	\N	2026-11-19 17:12:02.241685+07	fingerprint	\N	\N	\N	\N	11	\N
5865f38b-e005-4b99-a0f4-4d7155c167d9	6811811116	1	2611101	\N	2026-11-19 17:31:22+07	2026-11-19 17:31:53.135+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 17:31:53.130634+07	fingerprint	\N	\N	\N	\N	\N	\N
a629557b-8152-4e3d-b0a8-4402773ecd9d	6811811116	1	2611091	\N	2026-11-19 17:40:58+07	2026-11-19 17:41:38.576+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 17:41:38.564947+07	fingerprint	\N	\N	\N	\N	\N	\N
6a69901a-1c00-46a2-b9ff-630d42415239	6811811116	1	2611163	\N	2026-11-19 17:54:16+07	2026-11-19 17:54:47.314+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 17:54:47.303782+07	fingerprint	\N	\N	\N	\N	\N	\N
2eb889ea-932c-4d35-90fc-ac8fbe5fbd6a	6811811116	1	2611162	\N	2026-11-19 17:56:25+07	2026-11-19 17:56:56.614+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 17:56:56.609392+07	fingerprint	\N	\N	\N	\N	\N	\N
5ec98035-2276-4f77-a9fb-c0f46e4e134a	6811811116	1	2611161	\N	2026-11-19 17:56:28+07	2026-11-19 17:56:58.908+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 17:56:58.907184+07	fingerprint	\N	\N	\N	\N	\N	\N
21fcf67a-69e4-4968-a84b-13bda0eebb67	6811811116	1	2611022	\N	2026-11-19 17:56:51+07	2026-11-19 17:57:22.598+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 17:57:22.594053+07	fingerprint	\N	\N	\N	\N	\N	\N
8663637a-3f0b-488d-8a12-007a5df12b5b	6811811116	1	2611165	\N	2026-11-20 07:50:13+07	2026-11-20 07:50:45.843+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:50:45.842512+07	fingerprint	\N	\N	\N	\N	\N	\N
a2d8bc44-3920-4716-9093-d957e78af52f	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-19 18:02:41+07	2026-11-19 18:03:12.45+07	2026-11-19	leave	t	\N	\N	\N	\N	2026-11-19 18:03:12.443509+07	fingerprint	\N	\N	\N	\N	62	\N
ebf12b2c-a082-405a-a4b1-51008398c5d5	6811811116	1	2611164	\N	2026-11-19 18:02:49+07	2026-11-19 18:03:19.82+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 18:03:19.819357+07	fingerprint	\N	\N	\N	\N	\N	\N
5204446b-d558-4c52-b736-aac5a3ba6b21	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-19 18:16:16+07	2026-11-19 18:16:47.049+07	2026-11-19	leave	t	\N	\N	\N	\N	2026-11-19 18:16:47.037127+07	fingerprint	\N	\N	\N	\N	76	\N
e6adb88c-9ca0-497f-a56f-e35b55f82ec1	6811811116	1	506001	\N	2026-11-19 18:28:54+07	2026-11-19 18:29:24.673+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 18:29:24.667034+07	fingerprint	\N	\N	\N	\N	\N	\N
3b8e8ef1-918a-4ff0-8ef9-491933b26551	6811811116	1	2611022	\N	2026-11-20 10:23:09+07	2026-11-20 10:23:41.547+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:23:41.54381+07	fingerprint	\N	\N	\N	\N	\N	\N
acc12a1c-3e24-4d6d-bfb6-ee59c0283e47	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-19 18:29:01+07	2026-11-19 18:29:32.247+07	2026-11-19	leave	t	\N	\N	\N	\N	2026-11-19 18:29:32.246663+07	fingerprint	\N	\N	\N	\N	89	\N
e859c13f-9851-4ecd-8d60-1be2c249a954	6811811116	1	2611165	\N	2026-11-19 18:32:55+07	2026-11-19 18:33:26.503+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 18:33:26.49892+07	fingerprint	\N	\N	\N	\N	\N	\N
1fdf82c5-2d6c-44c6-aa5c-feb156205750	6811811116	1	2610281	\N	2026-11-19 18:50:58+07	2026-11-19 18:51:29.693+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 18:51:29.689585+07	fingerprint	\N	\N	\N	\N	\N	\N
341075d2-63ef-467a-9e06-c873d64b8529	6811811116	1	2610171	\N	2026-11-19 18:51:10+07	2026-11-19 18:51:41.499+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 18:51:41.495719+07	fingerprint	\N	\N	\N	\N	\N	\N
cd1a6c1f-5bc2-4b8e-b5d6-5c627f0a2640	6811811116	1	2611021	\N	2026-11-19 19:10:33+07	2026-11-19 19:11:04.769+07	2026-11-19	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-19 19:11:04.76427+07	fingerprint	\N	\N	\N	\N	\N	\N
bc4a8587-9129-4361-aef8-149ce38945ad	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-20 06:55:18+07	2026-11-20 07:14:59.02+07	2026-11-20	morning_in	t	\N	\N	\N	\N	2026-11-20 07:14:59.018663+07	fingerprint	\N	\N	\N	\N	\N	\N
4412d15f-723d-42f9-af31-0f3d7956ede4	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-20 07:22:59+07	2026-11-20 07:23:31.757+07	2026-11-20	morning_in	t	\N	\N	\N	\N	2026-11-20 07:23:31.753528+07	fingerprint	\N	\N	\N	\N	\N	\N
c4332610-190c-4d4e-9469-2ea4ec2f353b	6811811116	1	506001	\N	2026-11-20 07:51:51+07	2026-11-20 07:52:23.94+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:52:23.935741+07	fingerprint	\N	\N	\N	\N	\N	\N
32d364bc-0b99-42d7-a11e-871281e85d64	6811811116	1	506001	\N	2026-11-20 10:25:06+07	2026-11-20 10:25:39.195+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:25:39.19192+07	fingerprint	\N	\N	\N	\N	\N	\N
5ba264d9-68a2-4398-bd0f-bf72a5ce093f	6811811116	1	2611162	\N	2026-11-20 07:19:43+07	2026-11-20 07:20:16.005+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:20:15.966808+07	fingerprint	\N	\N	\N	\N	\N	\N
c5b3062a-309a-4ab4-9de6-ffafd6c8ea4a	6811811116	1	2611161	\N	2026-11-20 07:20:01+07	2026-11-20 07:20:34.006+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:20:34.00183+07	fingerprint	\N	\N	\N	\N	\N	\N
7161ae36-8849-4160-943b-4e4074e314f3	6811811116	1	2611163	\N	2026-11-20 07:20:12+07	2026-11-20 07:20:44.611+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:20:44.606719+07	fingerprint	\N	\N	\N	\N	\N	\N
54953bd8-aeed-4baa-8263-bbd50edfc047	6811811116	1	2611201	\N	2026-11-20 07:52:52+07	2026-11-20 07:53:24.241+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:53:24.238157+07	fingerprint	\N	\N	\N	\N	\N	\N
20cedea9-ba40-4678-8b8e-fe3979aac415	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-20 07:51:22+07	2026-11-20 07:51:54.842+07	2026-11-20	morning_in	t	\N	\N	\N	\N	2026-11-20 07:51:54.838568+07	fingerprint	\N	\N	\N	\N	\N	\N
4d54a235-80e5-4556-9f44-020c67c7a348	6811811116	1	2610171	\N	2026-11-20 07:32:17+07	2026-11-20 07:32:49.389+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:32:49.38482+07	fingerprint	\N	\N	\N	\N	\N	\N
a709cb00-58bd-40e3-97f2-beb057b23749	6811811116	1	2611164	\N	2026-11-20 07:34:54+07	2026-11-20 07:35:26.183+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:35:26.179109+07	fingerprint	\N	\N	\N	\N	\N	\N
e25c039c-1687-46db-a742-b24c05562929	6811811116	1	2611101	\N	2026-11-20 07:40:09+07	2026-11-20 07:40:41.617+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:40:41.613366+07	fingerprint	\N	\N	\N	\N	\N	\N
bd0a05f3-b53d-4a08-803b-a199d563d051	6811811116	1	2611022	\N	2026-11-20 08:02:45+07	2026-11-20 08:03:17.399+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 08:03:17.395766+07	fingerprint	\N	\N	\N	\N	\N	\N
a494c72a-ae45-48b9-85c0-3b318944fda6	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-20 06:51:56+07	2026-11-20 07:14:58.757+07	2026-11-20	morning_in	t	\N	\N	\N	\N	2026-11-20 07:14:58.682887+07	fingerprint	\N	\N	\N	\N	\N	\N
3495af95-9b43-42f0-aae8-47bf96864024	6811811116	1	2611091	\N	2026-11-20 10:01:03+07	2026-11-20 10:01:35.837+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:01:35.832543+07	fingerprint	\N	\N	\N	\N	\N	\N
45601696-7354-49dd-a427-feaaeaf0bd64	6811811116	1	2611161	\N	2026-11-20 12:14:21+07	2026-11-20 12:14:53.762+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:14:53.756826+07	fingerprint	\N	\N	\N	\N	\N	\N
1584efc8-f798-4872-9f8e-7b51d6dcbc11	6811811116	1	260817	\N	2026-11-20 07:44:27+07	2026-11-20 07:44:59.869+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:44:59.868343+07	fingerprint	\N	\N	\N	\N	\N	\N
f3b5bc6c-bb3d-4f7d-ad87-09016e6e20b0	6811811116	1	26090201	\N	2026-11-20 07:46:07+07	2026-11-20 07:46:39.458+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:46:39.453869+07	fingerprint	\N	\N	\N	\N	\N	\N
a481e69a-8a95-4935-842b-16e29201e167	6811811116	1	2611091	\N	2026-11-20 07:49:22+07	2026-11-20 07:49:54.405+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:49:54.402298+07	fingerprint	\N	\N	\N	\N	\N	\N
6ddd47b4-3b7c-443b-a471-1e62b9b2afa6	6811811116	1	2611021	\N	2026-11-20 07:49:37+07	2026-11-20 07:50:09.633+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 07:50:09.63019+07	fingerprint	\N	\N	\N	\N	\N	\N
4f1a4f8f-4798-47b4-a3f5-bd573b90cd20	6811811116	1	2611022	\N	2026-11-20 10:06:57+07	2026-11-20 10:07:29.747+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:07:29.74304+07	fingerprint	\N	\N	\N	\N	\N	\N
62ecb221-9371-4542-8f42-6ebab4f29afa	6811811116	1	2611091	\N	2026-11-20 10:10:52+07	2026-11-20 10:11:25.092+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:11:25.089013+07	fingerprint	\N	\N	\N	\N	\N	\N
e5be1265-0093-4c22-81fc-4d8d20c79be7	6811811116	1	2611021	\N	2026-11-20 10:11:06+07	2026-11-20 10:11:38.768+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:11:38.765199+07	fingerprint	\N	\N	\N	\N	\N	\N
d2a00fd9-c9d3-4c2d-9e82-0747eea91325	6811811116	1	2611021	\N	2026-11-20 10:27:42+07	2026-11-20 10:28:14.55+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:28:14.547268+07	fingerprint	\N	\N	\N	\N	\N	\N
fcf31f4d-f461-42b9-9718-d7426560644c	6811811116	1	2611091	\N	2026-11-20 12:04:02+07	2026-11-20 12:04:34.642+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:04:34.635067+07	fingerprint	\N	\N	\N	\N	\N	\N
dec05aea-313f-4183-8f79-0103d44bf9c9	6811811116	1	506001	\N	2026-11-20 10:12:37+07	2026-11-20 10:13:10.02+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 10:13:10.019337+07	fingerprint	\N	\N	\N	\N	\N	\N
6b43ec79-8540-471f-acbd-2db528b0a7d8	6811811116	1	260817	\N	2026-11-20 12:05:18+07	2026-11-20 12:05:50.676+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:05:50.675466+07	fingerprint	\N	\N	\N	\N	\N	\N
5fe1157e-7791-45ce-b987-673720abcd52	6811811116	1	2611021	\N	2026-11-20 12:06:14+07	2026-11-20 12:06:46.72+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:06:46.716889+07	fingerprint	\N	\N	\N	\N	\N	\N
dfae53d3-647c-4da1-ace7-3d91f286d9a9	6811811116	1	2611162	\N	2026-11-20 12:14:29+07	2026-11-20 12:15:02.125+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:15:02.12386+07	fingerprint	\N	\N	\N	\N	\N	\N
3c5e302c-d8ab-4b3d-b5fb-76618fedd731	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-20 07:42:29+07	2026-11-20 07:43:00.965+07	2026-11-20	morning_in	t	\N	\N	\N	\N	2026-11-20 07:43:00.962308+07	fingerprint	\N	\N	\N	\N	\N	\N
da1b5021-1bf7-4c7a-84b6-2c04ef16ff73	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-20 10:12:28+07	2026-11-20 10:13:00.228+07	2026-11-20	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-20 10:13:00.224442+07	fingerprint	\N	\N	\N	\N	\N	\N
994372a3-5527-43d3-873e-93919957fd77	6811811116	1	2611163	\N	2026-11-20 12:14:48+07	2026-11-20 12:15:20.755+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:15:20.751252+07	fingerprint	\N	\N	\N	\N	\N	\N
08ee8fd6-3100-4275-bc13-c4f3d02fb755	6811811116	1	26090201	\N	2026-11-20 12:15:01+07	2026-11-20 12:15:34.337+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:15:34.332833+07	fingerprint	\N	\N	\N	\N	\N	\N
93964def-3d70-453a-bd9c-0c6a44baba1a	6811811116	1	2611022	\N	2026-11-20 12:15:27+07	2026-11-20 12:16:00.134+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:16:00.129477+07	fingerprint	\N	\N	\N	\N	\N	\N
a5a22a93-7cbe-4faf-92cf-31035ad592b4	6811811116	1	506001	\N	2026-11-20 12:23:44+07	2026-11-20 12:24:18.041+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:24:18.036951+07	fingerprint	\N	\N	\N	\N	\N	\N
b64b59de-fe33-483b-bb54-2c261e833815	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-20 19:12:51+07	2026-11-20 19:13:24.957+07	2026-11-20	leave	t	\N	\N	\N	\N	2026-11-20 19:13:24.953294+07	fingerprint	\N	\N	\N	\N	132	\N
3161ef08-0f4b-414c-8ee1-b9ae4ac0b6c5	6811811116	1	2611021	\N	2026-11-20 19:14:39+07	2026-11-20 19:15:12.38+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 19:15:12.376671+07	fingerprint	\N	\N	\N	\N	\N	\N
7b16e6d6-fa12-407f-990c-cf7a5d346a83	6811811116	1	2611162	\N	2026-11-20 12:50:38+07	2026-11-20 12:51:10.835+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:51:10.829808+07	fingerprint	\N	\N	\N	\N	\N	\N
997055ef-a925-450d-84c1-059e17c8a2bc	6811811116	1	2611163	\N	2026-11-20 12:50:48+07	2026-11-20 12:51:21.571+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:51:21.56607+07	fingerprint	\N	\N	\N	\N	\N	\N
16979240-fc92-497e-91c9-3cce3cf5478e	6811811116	1	2611161	\N	2026-11-20 12:50:58+07	2026-11-20 12:51:31.141+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:51:31.139969+07	fingerprint	\N	\N	\N	\N	\N	\N
04251f20-dece-4c37-9047-f0bb875aaaa7	6811811116	1	26090201	\N	2026-11-20 12:58:57+07	2026-11-20 12:59:29.677+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 12:59:29.673149+07	fingerprint	\N	\N	\N	\N	\N	\N
8ed07392-3e92-4ddf-b966-ddedd46c2aa5	6811811116	1	2611022	\N	2026-11-20 13:00:11+07	2026-11-20 13:00:44.212+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 13:00:44.207271+07	fingerprint	\N	\N	\N	\N	\N	\N
86ffde1c-f2fd-4246-90ec-61906dc29486	6811811116	1	2611091	\N	2026-11-20 13:01:47+07	2026-11-20 13:02:20.093+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 13:02:20.088766+07	fingerprint	\N	\N	\N	\N	\N	\N
6f2788ed-f3a2-49a8-8845-be0a0cd873d2	6811811116	1	2611021	\N	2026-11-20 13:05:29+07	2026-11-20 13:06:02.01+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 13:06:02.006531+07	fingerprint	\N	\N	\N	\N	\N	\N
82cc70f2-299c-4358-9cfe-d8ec34ad8835	6811811116	1	506001	\N	2026-11-20 13:11:55+07	2026-11-20 13:12:27.722+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 13:12:27.718427+07	fingerprint	\N	\N	\N	\N	\N	\N
dcd6b7ef-bca0-4090-93a0-43c0a03161a2	6811811116	1	2611022	\N	2026-11-20 15:39:46+07	2026-11-20 15:40:19.511+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 15:40:19.505981+07	fingerprint	\N	\N	\N	\N	\N	\N
3c83178d-dc23-48d6-a746-7586a981dfaf	6811811116	1	2611022	\N	2026-11-20 15:47:44+07	2026-11-20 15:48:17.081+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 15:48:17.077641+07	fingerprint	\N	\N	\N	\N	\N	\N
d467cb6c-fa29-4096-a594-d76a2c8b19f2	6811811116	1	506001	\N	2026-11-20 20:10:18+07	2026-11-21 07:15:50.233+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:15:50.142827+07	fingerprint	\N	\N	\N	\N	\N	\N
eb8f2047-b2ee-4057-8cd7-ced1aed57cef	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-20 17:16:41+07	2026-11-20 17:17:14.783+07	2026-11-20	leave	t	\N	\N	\N	\N	2026-11-20 17:17:14.779948+07	fingerprint	\N	\N	\N	\N	16	\N
f25b1c26-1eda-449e-a81a-9654677935b8	6811811116	1	2611101	\N	2026-11-20 17:17:06+07	2026-11-20 17:17:40.018+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 17:17:40.014965+07	fingerprint	\N	\N	\N	\N	\N	\N
c9ad46d3-5dc7-42cd-99f4-9a2d54438db9	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-20 17:17:12+07	2026-11-20 17:17:45.28+07	2026-11-20	leave	t	\N	\N	\N	\N	2026-11-20 17:17:45.280351+07	fingerprint	\N	\N	\N	\N	17	\N
a1f88d2d-93e5-4d92-9d50-ded371cd872a	6811811116	1	2611164	\N	2026-11-20 17:41:08+07	2026-11-20 17:41:41.781+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 17:41:41.777609+07	fingerprint	\N	\N	\N	\N	\N	\N
6b8326b7-71a1-4c48-810b-a66ced8a90b3	6811811116	1	2611162	\N	2026-11-21 07:20:55+07	2026-11-21 07:21:29.523+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:21:29.517195+07	fingerprint	\N	\N	\N	\N	\N	\N
64b1438f-de4d-4c65-93c1-425f3226b865	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-20 17:41:19+07	2026-11-20 17:41:52.292+07	2026-11-20	leave	t	\N	\N	\N	\N	2026-11-20 17:41:52.288557+07	fingerprint	\N	\N	\N	\N	41	\N
655af563-0a0b-4c4c-aad4-63630db211cf	6811811116	1	2610281	\N	2026-11-20 18:21:41+07	2026-11-20 18:22:14.601+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:22:14.597718+07	fingerprint	\N	\N	\N	\N	\N	\N
8617a213-e907-4ec8-a6da-496b2605b041	6811811116	1	2610171	\N	2026-11-20 18:23:33+07	2026-11-20 18:24:06.188+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:24:06.185482+07	fingerprint	\N	\N	\N	\N	\N	\N
50266b4c-5eb0-4317-b455-7fdeee93a572	6811811116	1	2611091	\N	2026-11-20 18:38:11+07	2026-11-20 18:38:44.683+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:38:44.679609+07	fingerprint	\N	\N	\N	\N	\N	\N
becea428-2093-4dbe-a889-37d5658fb815	6811811116	1	260817	\N	2026-11-20 18:39:58+07	2026-11-20 18:40:31.436+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:40:31.431502+07	fingerprint	\N	\N	\N	\N	\N	\N
c2306acc-7ff2-47e3-9fe8-15e9c72a35f2	6811811116	1	26090201	\N	2026-11-20 18:41:36+07	2026-11-20 18:42:09.708+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:42:09.704301+07	fingerprint	\N	\N	\N	\N	\N	\N
baafcd9a-7491-4e78-8e55-be316f613d5e	6811811116	1	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-21 06:37:01+07	2026-11-21 07:15:50.487+07	2026-11-21	morning_in	t	\N	\N	\N	\N	2026-11-21 07:15:50.486338+07	fingerprint	\N	\N	\N	\N	\N	\N
40eecfca-b48e-4dfb-b8f1-844365e3eeeb	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-20 18:44:07+07	2026-11-20 18:44:41.104+07	2026-11-20	leave	t	\N	\N	\N	\N	2026-11-20 18:44:41.100998+07	fingerprint	\N	\N	\N	\N	104	\N
0c106a69-e475-4c89-bc26-9731623a98dd	6811811116	1	2611161	\N	2026-11-20 18:50:07+07	2026-11-20 18:50:41.169+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:50:41.1649+07	fingerprint	\N	\N	\N	\N	\N	\N
996eae92-1527-4d60-bc42-e1db75983db8	6811811116	1	2611162	\N	2026-11-20 18:50:17+07	2026-11-20 18:50:50.297+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:50:50.296585+07	fingerprint	\N	\N	\N	\N	\N	\N
e47e4c28-295e-46d5-a085-6abf695ff638	6811811116	1	2611163	\N	2026-11-20 18:50:40+07	2026-11-20 18:51:13.555+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:51:13.551895+07	fingerprint	\N	\N	\N	\N	\N	\N
dc334ab2-e992-474e-a1ce-ea0c0973ed75	6811811116	1	2611022	\N	2026-11-20 18:52:27+07	2026-11-20 18:53:00.197+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:53:00.193174+07	fingerprint	\N	\N	\N	\N	\N	\N
2a0cdc9a-8d19-4d9d-9ce3-2504b064cc4c	6811811116	1	2611165	\N	2026-11-20 18:55:26+07	2026-11-20 18:55:59.441+07	2026-11-20	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-20 18:55:59.437606+07	fingerprint	\N	\N	\N	\N	\N	\N
dcabe7c5-9b7f-4658-9960-adf80be649cf	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-20 07:42:37+07	2026-11-20 07:43:09.873+07	2026-11-20	morning_in	t	\N	\N	\N	\N	2026-11-20 07:43:09.871225+07	fingerprint	\N	\N	\N	\N	\N	\N
b144041b-10c6-4422-a7da-ffce2f7549c9	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-20 12:10:51+07	2026-11-20 12:11:23.959+07	2026-11-20	lunch_out	t	\N	\N	\N	\N	2026-11-20 12:11:23.954847+07	fingerprint	\N	\N	\N	\N	\N	\N
b3fe0e28-1673-4f22-9079-85ba795d0843	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-20 12:48:23+07	2026-11-20 12:48:55.705+07	2026-11-20	afternoon_in	t	\N	\N	\N	\N	2026-11-20 12:48:55.699299+07	fingerprint	\N	\N	\N	\N	\N	\N
979fe88c-597a-4f73-92f4-f21e8fd36067	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-20 18:59:06+07	2026-11-20 18:59:39.915+07	2026-11-20	leave	t	\N	\N	\N	\N	2026-11-20 18:59:39.912782+07	fingerprint	\N	\N	\N	\N	119	\N
e4f4a705-4892-4a4d-bca5-55777f00922a	6811811116	1	2611201	\N	2026-11-21 07:33:44+07	2026-11-21 07:34:18.594+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:34:18.590194+07	fingerprint	\N	\N	\N	\N	\N	\N
1e9c72e1-3487-4536-bd93-01028a8d830a	6811811116	1	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-21 07:06:02+07	2026-11-21 07:15:50.707+07	2026-11-21	morning_in	t	\N	\N	\N	\N	2026-11-21 07:15:50.706217+07	fingerprint	\N	\N	\N	\N	\N	\N
dc144090-88d7-4369-b332-a9d67579060e	6811811116	1	2611165	\N	2026-11-21 07:07:49+07	2026-11-21 07:15:50.925+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:15:50.923477+07	fingerprint	\N	\N	\N	\N	\N	\N
8685a289-d024-499c-b278-ce653313b716	6811811116	1	2610171	\N	2026-11-21 07:10:53+07	2026-11-21 07:15:51.148+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:15:51.146994+07	fingerprint	\N	\N	\N	\N	\N	\N
21edbe3d-e109-47b4-8892-f73de367c6e0	6811811116	1	2611163	\N	2026-11-21 07:19:52+07	2026-11-21 07:20:26.461+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:20:26.42948+07	fingerprint	\N	\N	\N	\N	\N	\N
5c03980e-6bc9-43ce-b06c-4a39d3a4218b	6811811116	1	506001	\N	2026-11-21 07:38:10+07	2026-11-21 07:38:44.501+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:38:44.496376+07	fingerprint	\N	\N	\N	\N	\N	\N
5c42f036-4994-4629-acdb-52b419b001c5	6811811116	1	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-21 07:20:16+07	2026-11-21 07:20:50.825+07	2026-11-21	morning_in	t	\N	\N	\N	\N	2026-11-21 07:20:50.638082+07	fingerprint	\N	\N	\N	\N	\N	\N
9a52a063-67c2-4368-ba52-cceab264ff04	6811811116	1	2610101	6b08aadd-86ab-42f4-84af-c8c76f382b0f	2026-11-21 07:28:55+07	2026-11-21 07:29:29.288+07	2026-11-21	morning_in	t	\N	\N	\N	\N	2026-11-21 07:29:29.282688+07	fingerprint	\N	\N	\N	\N	\N	\N
97a656f5-3481-404a-8554-39e79817a23b	6811811116	1	2611091	\N	2026-11-21 07:29:03+07	2026-11-21 07:29:37.088+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:29:37.08804+07	fingerprint	\N	\N	\N	\N	\N	\N
751963e4-b5e5-4374-9b77-0c5df6fa9d55	6811811116	1	2611164	\N	2026-11-21 07:32:26+07	2026-11-21 07:33:00.754+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:33:00.749665+07	fingerprint	\N	\N	\N	\N	\N	\N
f73b0047-e9e1-4ef4-a1ce-8a9c4c540c65	6811811116	1	2611101	\N	2026-11-21 07:46:26+07	2026-11-21 07:46:59.727+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:46:59.72691+07	fingerprint	\N	\N	\N	\N	\N	\N
99222f52-449d-4589-8f7f-2d434c81fa93	6811811116	1	2511033	b3198b83-ce41-464d-8388-196a1d37b9d5	2026-11-21 07:45:18+07	2026-11-21 07:45:52.672+07	2026-11-21	morning_in	t	\N	\N	\N	\N	2026-11-21 07:45:52.664452+07	fingerprint	\N	\N	\N	\N	\N	\N
b069ec39-f590-458d-851a-9090dfdf264d	6811811116	1	26090201	\N	2026-11-21 07:46:19+07	2026-11-21 07:46:53.45+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:46:53.446298+07	fingerprint	\N	\N	\N	\N	\N	\N
b18835ff-25fe-4e5c-96c6-ddae68008583	6811811116	1	2611021	\N	2026-11-21 07:46:59+07	2026-11-21 07:47:33.01+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:47:33.00633+07	fingerprint	\N	\N	\N	\N	\N	\N
b4416a19-6841-4f19-a3f2-48a318a1ea49	6811811116	1	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-21 07:47:50+07	2026-11-21 07:48:24.636+07	2026-11-21	morning_in	t	\N	\N	\N	\N	2026-11-21 07:48:24.632211+07	fingerprint	\N	\N	\N	\N	\N	\N
eae6b536-9516-44ca-8813-597e70843d1b	6811811116	1	260817	\N	2026-11-21 07:49:07+07	2026-11-21 07:49:41.774+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:49:41.771721+07	fingerprint	\N	\N	\N	\N	\N	\N
66a8b3dd-ed3e-4720-8f5b-ab208ec4b6d8	6811811116	1	2610281	\N	2026-11-21 07:55:15+07	2026-11-21 07:55:49.108+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 07:55:49.10442+07	fingerprint	\N	\N	\N	\N	\N	\N
e8f44052-6d03-4163-86ef-163264f6dad4	6811811116	1	26090201	\N	2026-11-21 12:00:04+07	2026-11-21 12:00:39.064+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 12:00:39.053926+07	fingerprint	\N	\N	\N	\N	\N	\N
54f95135-d7ea-4ea8-a255-690b7f7fbd0a	6811811116	1	2611021	\N	2026-11-21 12:01:09+07	2026-11-21 12:01:43.609+07	2026-11-21	\N	f	unmatched_employee_code	\N	\N	\N	2026-11-21 12:01:43.605412+07	fingerprint	\N	\N	\N	\N	\N	\N
832eb06d-3e4e-4ae8-80f5-507d47b5bf2d	APP	1000	260831	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-21 17:00:00+07	2026-11-23 09:28:11.338+07	2026-11-21	leave	t	\N	\N	\N	\N	2026-11-23 09:28:11.280907+07	app	6cd31da5-3bd9-41d6-918b-3ab43ab55ae2	\N	\N	\N	\N	\N
20fd5025-23b0-43ee-9a5e-d29d073aaea3	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 07:42:36.765+07	2026-11-27 07:42:36.767+07	2026-11-27	morning_in	t	\N	\N	\N	\N	2026-11-27 07:42:36.76048+07	app	9397ee92-67c4-446b-8d3c-ca507e16bef9	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/6afa219a-5328-462f-9805-ed3ec38de91b.jpg
da1ddd11-6c41-4009-b22e-87831943cdc5	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 09:10:05.623+07	2026-11-27 09:10:05.626+07	2026-11-27	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-27 09:10:05.623578+07	app	fb3851e2-4a6f-4764-a99b-b1c402903852	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/b94456d5-b988-4d63-bd7b-81f6962df556.jpg
faffa4f8-c047-4101-a0f0-5710adbcf07f	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-26 11:21:01.459+07	2026-11-26 11:21:01.46+07	2026-11-26	morning_in	t	\N	\N	201	\N	2026-11-26 11:21:01.458806+07	app	a00294c9-700f-4abe-83f5-ac78345dfcb2	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/244e0b9a-e220-43f2-a109-ca5baec44f9b.jpg
d6682636-090b-4db5-a759-be35088c47a1	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-26 11:26:39.74+07	2026-11-26 11:26:39.74+07	2026-11-26	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-26 11:26:39.74116+07	app	b5c0b182-ab1e-4c5f-b9db-21efe1506986	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/a2668d53-5c32-4823-bf30-726710a73df5.jpg
31e76900-8024-4f32-a890-9f144f577fc7	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-26 14:04:52.82+07	2026-11-26 14:04:52.826+07	2026-11-26	\N	f	outside_window	\N	\N	\N	2026-11-26 14:04:52.820861+07	app	ba9de80c-2848-4c8c-9708-7a5a75901b26	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/41d76196-cf80-415a-a957-d70bc2e4b125.jpg
b4d6df8f-61b1-44f7-9f23-81fc7677d399	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-26 14:30:36.812+07	2026-11-26 14:30:36.813+07	2026-11-26	\N	f	outside_window	\N	\N	\N	2026-11-26 14:30:36.812933+07	app	7f1e4d28-06a8-48c8-b588-d74d7dec5eb0	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/2fcc7da3-5e41-4d68-b03a-0eae50ce1dfa.jpg
c82b407a-a5c0-4e59-b465-95b804da849d	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-26 15:43:02.951+07	2026-11-26 15:43:02.951+07	2026-11-26	\N	f	outside_window	\N	\N	\N	2026-11-26 15:43:02.951139+07	app	c7bf6e01-7147-4132-93b8-32e173f0960c	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-26/07cc7dd9-2e32-4484-9cef-ad290723a6be.jpg
4844953e-9851-4826-b316-b10ed1bb6993	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 10:06:42.728+07	2026-11-27 10:06:42.728+07	2026-11-27	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-27 10:06:42.728381+07	app	df891fbd-7fcc-4e26-b4b3-273921d8f55f	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/f4d33ec8-70aa-4649-806e-83a423a59bcd.jpg
b718c407-075b-4961-8e4b-42e2bf12722a	APP	1000	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-27 09:22:50.856+07	2026-11-27 09:22:50.856+07	2026-11-27	morning_in	t	\N	\N	82	\N	2026-11-27 09:22:50.856452+07	app	d0a52957-7dde-48f8-9131-93fe8c2be970	37.4219983	-122.084	5	\N	attendance/6326f502-6452-476e-9e20-2734df8360a0/2026-11-27/d3bc67b1-f3ae-4f7f-b82e-aeef2c2c94d2.jpg
05871e93-be93-4c62-bc2b-2b608f6148ff	APP	1000	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-17 17:00:00+07	2026-11-27 09:25:36.552+07	2026-11-17	leave	t	\N	\N	\N	\N	2026-11-27 09:25:36.500868+07	app	7a4ef7dd-38d8-428c-b6d6-f7e56b71ddbd	\N	\N	\N	\N	\N
487aec99-9792-4599-9c71-80bc9c2fbac2	APP	1000	2609121	6326f502-6452-476e-9e20-2734df8360a0	2026-11-21 17:00:00+07	2026-11-27 09:25:38.964+07	2026-11-21	leave	t	\N	\N	\N	\N	2026-11-27 09:25:38.962782+07	app	820d5959-b807-41cf-abed-5745ae912d50	\N	\N	\N	\N	\N
d1064af3-77a5-481f-895f-f73d8ac9ac5e	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 10:15:52.15+07	2026-11-27 10:15:52.153+07	2026-11-27	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-27 10:15:52.15127+07	app	aa47feea-37f3-4444-b318-73406d203bdb	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/bc98071e-a185-4576-bd8b-a57cbee0eb50.jpg
c3143651-7c9d-4fde-ad53-9e7fdca06d65	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 10:19:27.229+07	2026-11-27 10:19:27.229+07	2026-11-27	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-27 10:19:27.229349+07	app	7f3d9156-c4ea-44c2-8dd1-c93caef40eb7	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/cba6b3ba-6e33-4c48-86af-e44731eb8f76.jpg
62ec5c9f-b379-4824-b7a5-e0d96238f9dc	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 11:01:44.052+07	2026-11-27 11:01:44.052+07	2026-11-27	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-27 11:01:44.052085+07	app	239e12b2-9fb0-4efc-84a7-cb124777b697	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/d903f7dd-0f06-4012-9d60-3b0bd6091b8e.jpg
8d4ddffa-ac4a-4cd2-b1ca-d07fbfea6777	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 16:08:56.858+07	2026-11-27 16:08:56.864+07	2026-11-27	\N	f	outside_window	\N	\N	\N	2026-11-27 16:08:56.858489+07	app	4aa1fa16-8a23-49e3-bade-8191d4d2d9e1	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/af8779af-8b08-4170-8f4a-3439d3c9c96d.jpg
b2a64047-5978-40e0-8954-e8178712c5c1	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 16:09:11.108+07	2026-11-27 16:09:11.108+07	2026-11-27	\N	f	outside_window	\N	\N	\N	2026-11-27 16:09:11.108383+07	app	e0c54aa3-3c5e-4a16-b654-d7fbef1f35bf	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/8cc13a28-1f26-4202-ac6d-44cb4f1c4edd.jpg
6035bc55-8ee6-4ac8-ba1d-85e7ec7e035c	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 16:27:26.019+07	2026-11-27 16:27:26.02+07	2026-11-27	\N	f	outside_window	\N	\N	\N	2026-11-27 16:27:26.019841+07	app	5f07ccd7-61c7-4883-8f58-3221f9b897f8	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/a4bd8d5d-aada-4399-9af6-c47a22a38c29.jpg
cea69cf9-8c33-4c0d-be87-9093a4e8eee0	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 16:27:40.326+07	2026-11-27 16:27:40.327+07	2026-11-27	\N	f	outside_window	\N	\N	\N	2026-11-27 16:27:40.326995+07	app	87777b71-bd2d-42f9-a05e-25fc1915dd4b	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/5fdf11d2-ecca-4b8c-9621-b29b8d51078b.jpg
617acfc2-029a-42d4-9ee5-88ed81e6201c	APP	1000	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-27 13:13:20.113+07	2026-11-27 13:13:20.115+07	2026-11-27	afternoon_in	t	\N	\N	13	\N	2026-11-27 13:13:20.113401+07	app	434561a3-0077-4637-a2ec-ce85bf3e8980	37.4219983	-122.084	5	\N	attendance/80882333-58a6-492c-8b04-e26d4e8ad3be/2026-11-27/805bacda-2b16-4d1f-8de6-9efd9a59924f.jpg
d0f1977c-34d6-4b62-ada0-2b3eefb951e0	APP	1000	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-28 08:49:59.451+07	2026-11-28 08:49:59.453+07	2026-11-28	morning_in	t	\N	\N	49	\N	2026-11-28 08:49:59.450719+07	app	f3d61b27-c4a3-44f9-8b3e-7bf4f779540e	37.4219983	-122.084	5	\N	attendance/80882333-58a6-492c-8b04-e26d4e8ad3be/2026-11-28/3242fbfd-095a-4b5a-bff7-e9661d9221c5.jpg
d447343d-c7bd-4b34-920e-c68e4b4d2589	APP	1000	26061601	1becbc4e-3577-4c25-994d-65be2f6ad328	2026-11-27 10:51:22.442+07	2026-11-27 10:51:22.444+07	2026-11-27	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-27 10:51:22.441953+07	app	c155937f-8d50-4d72-a80b-1fcc3501641d	37.4219983	-122.084	5	\N	attendance/1becbc4e-3577-4c25-994d-65be2f6ad328/2026-11-27/cea31501-8060-46c4-8d74-749f8478730d.jpg
657d3769-18b0-46f9-a4f7-ce175682c179	APP	1000	2609261	80882333-58a6-492c-8b04-e26d4e8ad3be	2026-11-28 08:50:38.12+07	2026-11-28 08:50:38.12+07	2026-11-28	morning_in	f	duplicate_in_window	\N	\N	\N	2026-11-28 08:50:38.120593+07	app	38c47fc1-f2dd-49f9-b782-7a14a0b9cda4	37.4219983	-122.084	5	\N	attendance/80882333-58a6-492c-8b04-e26d4e8ad3be/2026-11-28/be15ced6-bb11-4466-9cb5-75157e28af32.jpg
\.


--
-- Data for Name: expense_claim_items; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.expense_claim_items (id, expense_claim_id, description, amount, category, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: expense_claims; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.expense_claims (id, title, date, category, total_amount, currency, description, project_id, payment_method, receipt_url, status, reviewed_by, reviewed_at, review_note, approver_signature, created_at, updated_at, created_by, submitter_id) FROM stdin;
\.


--
-- Data for Name: leave_balance_adjustments; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.leave_balance_adjustments (id, employee_id, year, leave_type, amount, reason, related_leave_request_id, created_at, updated_at, created_by) FROM stdin;
dddd2bd0-84a9-4f56-9e10-bcbc1e099fd0	80882333-58a6-492c-8b04-e26d4e8ad3be	2026	other	-1.00	Auto-deducted: leave request ea6a0f69-3165-4abd-b6ac-bbd7927df0dd approved	ea6a0f69-3165-4abd-b6ac-bbd7927df0dd	2026-11-28 14:22:33.052755+07	2026-11-28 14:22:33.052755+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
\.


--
-- Data for Name: leave_balances; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.leave_balances (id, employee_id, year, annual, sick, other, created_at, updated_at, created_by) FROM stdin;
2618bdb7-2711-4b3b-9686-22276b33c372	80882333-58a6-492c-8b04-e26d4e8ad3be	2026	0.00	0.00	-1.00	2026-11-28 14:22:33.052755+07	2026-11-28 14:22:33.052755+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
\.


--
-- Data for Name: leave_requests; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.leave_requests (id, employee_id, type, start_date, end_date, days, reason, status, reviewed_by, review_note, approver_signature, created_at, updated_at, created_by, payroll_treatment) FROM stdin;
ea6a0f69-3165-4abd-b6ac-bbd7927df0dd	80882333-58a6-492c-8b04-e26d4e8ad3be	other	2026-11-28	2026-11-28	1.00	Medical / Doctor visit	approved	81c34f06-18d1-45cc-9216-2a5f94e50fab	\N	\N	2026-11-28 14:14:26.079426+07	2026-11-28 14:22:33.052755+07	80882333-58a6-492c-8b04-e26d4e8ad3be	paid
\.


--
-- Data for Name: payroll_calculation_snapshots; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.payroll_calculation_snapshots (id, payroll_record_id, working_schedule_id, policy_settings_id, working_days_per_week_used, hours_per_day_used, working_days_in_period, expected_hours, actual_hours, overtime_hours, overtime_rate_multiplier_used, paid_leave_days, unpaid_leave_days, absent_days, social_security_eligible, social_security_rate_used, social_security_base_used, notes, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: payroll_components; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.payroll_components (id, code, name, component_type, is_statutory, is_active, description, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: payroll_line_items; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.payroll_line_items (id, payroll_record_id, component_id, component_code_snapshot, component_name_snapshot, component_type, amount, notes, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: payroll_periods; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.payroll_periods (id, name, period_start, period_end, status, calculation_date, reviewed_at, reviewed_by, approved_at, approved_by, paid_at, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: payroll_policy_settings; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.payroll_policy_settings (id, effective_date, social_security_employee_rate, social_security_employer_rate, social_security_salary_cap, social_security_eligible_employment_types, overtime_rate_multiplier, notes, created_at, created_by, ot_weekday_multiplier, ot_holiday_multiplier) FROM stdin;
\.


--
-- Data for Name: payroll_records; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.payroll_records (id, employee_id, department, role, payroll_period_id, pay_period_start, pay_period_end, pay_date, pay_type, basic_pay, overtime, bonus, commission, allowances, tax_deduction, social_security, health_insurance, other_deductions, hours_worked, hourly_rate, status, adjusts_record_id, reviewed_at, reviewed_by, approved_at, approved_by, paid_at, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: training_participants; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.training_participants (id, training_record_id, member_id, attended, score, passed, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: training_records; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.training_records (id, title, category, type, provider, trainer_id, scheduled_date, completed_date, duration_hours, location, description, status, max_participants, cost, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: work_assignments; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.work_assignments (id, user_id, project_id, work_order_id, scheduled_job_id, task_id, is_primary, assignment_role, notes, assigned_at, assigned_by, created_at) FROM stdin;
726e9c55-53f3-4ca8-8363-ec51388fa59b	80882333-58a6-492c-8b04-e26d4e8ad3be	\N	8eb4a019-9508-4874-8168-5b3e4704fada	\N	\N	f	\N	\N	2026-11-28 11:20:50.711908+07	\N	2026-11-28 11:20:50.711908+07
7727ac20-713e-48cc-8e5a-667e0502c454	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	8eb4a019-9508-4874-8168-5b3e4704fada	\N	\N	f	\N	\N	2026-11-28 11:20:51.040753+07	\N	2026-11-28 11:20:51.040753+07
040fec8a-9686-4051-a9c9-8dfeba0e0bfe	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	4c13d2b5-4052-4432-8adf-cee62a2feffb	\N	\N	f	\N	\N	2026-11-27 10:50:57.927718+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-27 10:50:57.927718+07
5ec79e3c-fa34-461a-8af7-cab14bc38b68	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	06b2fd69-bf7e-4e73-985d-fd3bf182f539	\N	\N	f	\N	\N	2026-11-27 16:26:50.02888+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-27 16:26:50.02888+07
\.


--
-- Data for Name: work_progress_updates; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.work_progress_updates (id, user_id, project_id, work_order_id, scheduled_job_id, task_id, progress_percent, status, notes, occurred_at, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: work_session_segments; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.work_session_segments (id, work_session_id, user_id, segment_type, started_at, ended_at, created_at, created_by) FROM stdin;
d808e583-9746-44d1-88bf-47552e988dc9	d2acc1a8-7602-4129-8ed0-e14782df9486	1becbc4e-3577-4c25-994d-65be2f6ad328	work	2026-11-27 10:51:22.723+07	2026-11-27 11:01:43.914+07	2026-11-27 10:51:22.723495+07	1becbc4e-3577-4c25-994d-65be2f6ad328
8ae279ee-8a38-4d78-b92b-d76c7b8f7e18	00ebb5c4-9d6b-419c-9341-dea801cfac47	1becbc4e-3577-4c25-994d-65be2f6ad328	work	2026-11-27 16:08:57.114+07	2026-11-27 16:09:10.845+07	2026-11-27 16:08:57.115008+07	1becbc4e-3577-4c25-994d-65be2f6ad328
e4264b73-b197-4c87-abad-5b057bef0873	3ac41c7d-bdac-48cb-8087-cdf97adfe6dc	1becbc4e-3577-4c25-994d-65be2f6ad328	work	2026-11-27 16:27:26.29+07	2026-11-27 16:27:40.053+07	2026-11-27 16:27:26.291263+07	1becbc4e-3577-4c25-994d-65be2f6ad328
bd29481d-ad96-47e5-bb37-3bec7cd173c9	987624b8-52bd-4ace-8c3f-85903a24c12c	80882333-58a6-492c-8b04-e26d4e8ad3be	work	2026-11-28 08:49:59.717+07	2026-11-28 08:50:37.858+07	2026-11-28 08:49:59.717678+07	80882333-58a6-492c-8b04-e26d4e8ad3be
\.


--
-- Data for Name: work_sessions; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.work_sessions (id, user_id, project_id, work_order_id, scheduled_job_id, task_id, status, check_in_at, check_out_at, notes, created_at, updated_at, created_by, started_at, check_in_selfie_storage_key, check_in_latitude, check_in_longitude, check_in_accuracy, check_out_selfie_storage_key, check_out_latitude, check_out_longitude, check_out_accuracy, job_status_at_checkout, checkout_type) FROM stdin;
d2acc1a8-7602-4129-8ed0-e14782df9486	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	4c13d2b5-4052-4432-8adf-cee62a2feffb	\N	\N	completed	2026-11-27 10:51:22.723+07	2026-11-27 11:01:43.914+07	GPS: 37.42200, -122.08400	2026-11-27 10:51:22.723495+07	2026-11-27 11:26:10.252969+07	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	\N	\N	\N	\N	\N	\N	\N	\N	completed	manual
00ebb5c4-9d6b-419c-9341-dea801cfac47	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	8eb4a019-9508-4874-8168-5b3e4704fada	\N	\N	completed	2026-11-27 16:08:57.114+07	2026-11-27 16:09:10.845+07	GPS: 37.42200, -122.08400	2026-11-27 16:08:57.115008+07	2026-11-27 16:09:10.987535+07	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	\N	\N	\N	\N	\N	\N	\N	\N	completed	manual
3ac41c7d-bdac-48cb-8087-cdf97adfe6dc	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	06b2fd69-bf7e-4e73-985d-fd3bf182f539	\N	\N	completed	2026-11-27 16:27:26.29+07	2026-11-27 16:27:40.053+07	GPS: 37.42200, -122.08400	2026-11-27 16:27:26.291263+07	2026-11-27 16:27:40.193684+07	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	\N	\N	\N	\N	\N	\N	\N	\N	completed	manual
987624b8-52bd-4ace-8c3f-85903a24c12c	80882333-58a6-492c-8b04-e26d4e8ad3be	\N	8eb4a019-9508-4874-8168-5b3e4704fada	\N	\N	completed	2026-11-28 08:49:59.717+07	2026-11-28 08:50:37.858+07	GPS: 37.42200, -122.08400	2026-11-28 08:49:59.717678+07	2026-11-28 08:50:37.993749+07	80882333-58a6-492c-8b04-e26d4e8ad3be	\N	\N	\N	\N	\N	\N	\N	\N	\N	completed	manual
\.


--
-- Data for Name: working_schedules; Type: TABLE DATA; Schema: hr; Owner: postgres
--

COPY hr.working_schedules (id, employee_id, working_days_per_week, hours_per_day, effective_date, notes, created_at, created_by, start_time, end_time) FROM stdin;
\.


--
-- Data for Name: brands; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.brands (id, name, abbreviation, created_at, updated_at, created_by, description, image_url, url) FROM stdin;
5741b013-e4df-4a08-89e9-5e11c2d6351b	Dometic	DOM	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
27f3d209-a7a8-4c20-99d6-43af19f5dbe7	Climma	CLI	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
72dddec2-67d9-4b8d-8db4-89f396281cc6	Vitrifrigo	VTR	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
93d5f6da-1f3d-484d-8c51-960f2540f875	Sea-fire	SEF	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
47de114d-139c-4ff2-8c71-1e8acbb7d459	Fischer Panda	FSP	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
8f9ddcf3-ca03-4d65-ba4c-b08e4cceb102	Idromar	IDM	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
c9e44ad8-3a2d-4324-beca-f2f75cc534df	Marco	MRC	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
a9f6ac27-9cce-4674-9478-72d8c45a46a1	Whisper power	WSP	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
536f1ce8-9232-4064-b876-db540120802b	Gianneschi	GNC	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
54fda56a-3fa5-4d60-b4a3-cdb19d1ae98f	Frigoboat	FRG	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
34e52872-6fbb-45b6-9233-8d07b1ac50a8	Guidi	GID	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
36f013e3-ea84-4b5e-8aef-b64f8836884a	GROCO	GRC	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
59b4bf25-0d70-462e-999e-e3ba451c094c	Vimar	VIM	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
cb209a93-2a92-4f6e-91a0-e9249ba6cc41	imtra	IMT	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
e46f90c1-3800-493b-b88b-b16327175313	Maretron	MRT	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
4d66fd62-5438-4a9e-a0f9-02ea9cd36f0d	Tecnicomar	TCN	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
13d7dbd9-c734-447f-8b97-263acd7a9ffb	FCI	FCI	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
d30f3183-955a-40c5-8a4c-11cbd4bbd174	Applied Membranes	APM	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
361248de-6f4b-4273-919f-26aef12235a2	Trident	TRD	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
5b97964b-4be3-4322-84f7-9947960f7bca	Blue Marine	BLM	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
84f7abd5-3c13-4e55-a8ef-1d0c81df4014	Trudesign	TDS	2026-11-19 16:33:31.164751+07	2026-11-19 16:33:31.164751+07	\N	\N	\N	\N
\.


--
-- Data for Name: item_categories; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.item_categories (id, name, parent_id, created_at, code, abbreviation) FROM stdin;
2271a7d1-9bb1-414b-88eb-d548ac5c2406	Other	\N	2026-11-19 16:33:31.164751+07	00	Other
102db2ed-658b-4f56-9f1f-c28f48ed3cfd	Electrical & Electronic Systems	\N	2026-11-19 16:33:31.164751+07	01	Elec
37f2f462-e865-4329-993b-7a585c19bebd	Generator Systems	\N	2026-11-19 16:33:31.164751+07	02	Gen
781706c5-d575-4810-94cb-fa594c4b8b1b	Water Maker Desalination Systems	\N	2026-11-19 16:33:31.164751+07	03	WM
f4d051cf-930d-468a-b493-ad702cae8cdf	Plumbing Systems	\N	2026-11-19 16:33:31.164751+07	04	Plum
db16606a-d686-44a4-888c-bbd37962c2b2	Cooling Systems	\N	2026-11-19 16:33:31.164751+07	05	Cool
f2e413f7-cca7-4323-8fcb-71f66d79bf2b	Cleaning	\N	2026-11-19 16:33:31.164751+07	06	TBA
7f39c3b9-3835-4c3d-a00d-a5093e786b07	Engine Room, Pumps & Auxiliary	\N	2026-11-19 16:33:31.164751+07	07	Eng
782b9f36-dc33-4088-9423-e69c6ff5a994	Tool & Equipment	\N	2026-11-19 16:33:31.164751+07	08	Tool
23897d9c-4ebc-436e-bda2-1cdbb2dea4fb	Comsumables	\N	2026-11-19 16:33:31.164751+07	09	Cons
\.


--
-- Data for Name: items; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.items (id, description, part_code, stock_code, unit_price, created_at, updated_at, created_by, company_id, category_id, unit_id, brand_id, return_policy, image_path, updated_by, part_name, part_no, barcode, item_type, unit_cost, unit_sell_price, reorder_point, is_active, equivalent_group_id, tracking_type) FROM stdin;
a473237c-208a-4275-a053-baf7c00c8b90	สินค้าทดสอบ	TEST00010001	MRC06M10001	50.00	2026-11-28 16:03:54.323246+07	2026-11-28 16:03:54.323246+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	9040fee5-6cc2-49f9-9b90-07f21034e43d	f2e413f7-cca7-4323-8fcb-71f66d79bf2b	b62ee364-ea88-47ab-baed-9929746339ad	c9e44ad8-3a2d-4324-beca-f2f75cc534df	none	\N	\N	สินค้าทดสอบ	TEST00010001	MRC06M10001	part	0.00	50.00	5.000	t	\N	none
\.


--
-- Data for Name: lot_lines; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.lot_lines (id, lot_id, part_id, quantity, cost_per_unit, selling_price_snapshot, created_at) FROM stdin;
\.


--
-- Data for Name: lots; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.lots (id, lot_no, received_by, received_at, note, image_path, created_at, po_number, supplier_id, updated_by, updated_at) FROM stdin;
\.


--
-- Data for Name: part_price_log; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.part_price_log (id, part_id, old_price, new_price, updated_by, updated_at) FROM stdin;
\.


--
-- Data for Name: requisition_lines; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.requisition_lines (id, requisition_id, part_id, quantity, unit_price_snapshot, created_at) FROM stdin;
\.


--
-- Data for Name: requisitions; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.requisitions (id, requested_by, status, reviewed_by, reviewed_at, evidence_image_path, created_at, expires_at) FROM stdin;
\.


--
-- Data for Name: return_lines; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.return_lines (id, return_id, requisition_line_id, quantity, created_at) FROM stdin;
\.


--
-- Data for Name: returns; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.returns (id, returned_by, status, reviewed_by, reviewed_at, evidence_image_path, created_at, expires_at) FROM stdin;
\.


--
-- Data for Name: sale_lines; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.sale_lines (id, sale_id, part_id, quantity, original_price, sold_price, created_at) FROM stdin;
\.


--
-- Data for Name: sales; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.sales (id, created_by, customer_name, vessel_name, status, reviewed_by, reviewed_at, evidence_image_path, created_at, expires_at) FROM stdin;
\.


--
-- Data for Name: stock_adjustment_lines; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.stock_adjustment_lines (id, adjustment_id, lot_id, part_id, quantity, created_at, item_id, location_id, quantity_before, quantity_after, reason, warehouse_id, item_unit_id) FROM stdin;
\.


--
-- Data for Name: stock_adjustments; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.stock_adjustments (id, created_by, status, reviewed_by, reviewed_at, reason, evidence_image_path, created_at, expires_at, adjustment_no, warehouse_id, adjusted_by, approved_by, approved_at, updated_at) FROM stdin;
\.


--
-- Data for Name: stock_ledger; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.stock_ledger (id, part_id, lot_id, movement_type, quantity, source_document_type, source_document_id, source_document_line_id, actor, created_at, notes, warehouse_id) FROM stdin;
\.


--
-- Data for Name: stock_reservations; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.stock_reservations (id, source_type, source_line_id, part_id, lot_id, quantity, status, created_at) FROM stdin;
\.


--
-- Data for Name: units; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.units (id, name, abbreviation, is_active, created_at) FROM stdin;
483ad8ca-8be1-49dd-87a0-078063f575d8	BOX	BOX	t	2026-09-12 15:30:07.180279+07
b62ee364-ea88-47ab-baed-9929746339ad	EA	EA	t	2026-09-12 15:30:07.180279+07
aa09c782-8d4a-4f87-9bae-fcb89257d02d	KIT	KIT	t	2026-09-12 15:30:07.180279+07
ed43bb21-1681-40db-9e52-7830c8f08cd7	Job	JOB	t	2026-10-06 12:23:15.561964+07
efa0d06a-8bea-441d-a4af-7690fad13e7a	Meter	M	t	2026-09-14 08:41:26.609063+07
d2b5b6b6-3bb3-46b0-a555-30cc9671a7b4	Gallon	GLN	t	2026-09-17 19:01:39.832487+07
b68f5321-3121-4005-bf14-c1d535e82c35	Set	SET	t	2026-09-14 08:41:26.609063+07
bdb999f0-e0a5-4f40-8b94-18d3487c2c84	Lot	LOT	t	2026-09-14 08:41:26.609063+07
76dc66e9-6cd6-4e8a-a786-d9b4ac80fd7b	Liter	L	t	2026-09-21 15:11:33.050271+07
\.


--
-- Data for Name: warehouse_locations; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.warehouse_locations (id, warehouse_id, code, description, is_active, created_at, is_default) FROM stdin;
\.


--
-- Data for Name: warehouses; Type: TABLE DATA; Schema: inventory; Owner: postgres
--

COPY inventory.warehouses (id, name, code, address, city, manager_id, phone, is_default, status, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: contracts; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.contracts (id, contract_number, title, contract_type, status, counterparty_name, client_id, project_id, start_date, end_date, value, currency, billing_cycle, terms, signatories, tags, document_url, renewal_reminder_days, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: job_part_stock_reservations; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.job_part_stock_reservations (id, job_part_id, stock_reservation_id, created_at) FROM stdin;
\.


--
-- Data for Name: job_part_usages; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.job_part_usages (id, job_part_id, user_id, quantity, notes, occurred_at, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: job_parts; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.job_parts (id, work_order_id, technician_report_id, item_id, part_name, part_no, unit, source, status, quantity_planned, quantity_requested, quantity_issued, quantity_used, quantity_returned, unit_cost, unit_sell_price, requested_by, issued_by, requested_at, issued_at, used_at, returned_at, notes, created_at, updated_at, created_by, warehouse_id, work_session_id) FROM stdin;
\.


--
-- Data for Name: maintenance_schedules; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.maintenance_schedules (id, title, description, asset_id, type, frequency, scheduled_date, next_due_date, status, priority, assigned_to, estimated_cost, actual_cost, estimated_duration, notes, completed_date, completion_notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: qc_checklist_items; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.qc_checklist_items (id, qc_inspection_id, category, description, result, notes, required, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: qc_inspections; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.qc_inspections (id, inspection_number, title, type, status, priority, scheduled_date, completed_date, inspector, project_id, work_order_id, asset_id, overall_score, findings, corrective_actions, follow_up_date, attachments, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: safety_corrective_actions; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.safety_corrective_actions (id, safety_incident_id, action, assigned_to, due_date, completed, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: safety_incidents; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.safety_incidents (id, incident_number, title, type, severity, status, incident_date, incident_time, location, reported_by, involved_persons, witnesses, description, immediate_actions, root_cause, injury_details, medical_attention, lost_work_days, estimated_cost, project_id, closed_date, closed_by, attachments, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: scheduled_jobs; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.scheduled_jobs (id, job_number, title, description, job_type, priority, status, scheduled_date, scheduled_start_time, scheduled_end_time, actual_start_time, actual_end_time, completion_notes, location, client_id, client_name, project_id, required_skills, required_equipment, recurring_pattern, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: technician_reports; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.technician_reports (id, report_number, date, technician_id, project_id, work_order_id, scheduled_job_id, invoice_id, external_invoice_reference, work_description, work_type, location, start_time, end_time, hours_worked, overtime_hours, total_parts_cost, labor_rate, total_customer_parts_price, photos, findings, recommendations, customer_signature, customer_name, status, notes, journal_entry_id, created_at, updated_at, created_by, work_session_id, auto_generated, report_kind) FROM stdin;
c472818d-abe9-4ea7-876e-8582ed718fbd	c472818d-abe9-4ea7-876e-8582ed718fbd	2026-11-27 11:26:10.405+07	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	4c13d2b5-4052-4432-8adf-cee62a2feffb	\N	\N	\N	โขลกพริกกับกระเทียมหยาบๆ แล้วตั้งกระทะใส่น้ำมัน ผัดพริกกระเทียมไฟกลางให้หอมฟุ้ง\nใส่เนื้อสัตว์ลงไปผัดให้รวนจนเกือบสุก\nปรุงรสด้วยซอสหอยนางรม ซีอิ๊วขาว น้ำปลา และน้ำตาลนิดหน่อย (เติมน้ำเปล่าหรือซีอิ๊วดำได้ตามชอบ)\nเร่งไฟแรงแล้วผัดคลุกเคล้าให้ซอสเข้าเนื้อและแห้งกำลังดี\nใส่ใบกะเพราลงไปผัดเร็วๆ แค่พอสลดแล้วรีบปิดเตา\nตักราดข้าวสวยร้อนๆ กินคู่กับไข่ดาวกรอบๆ ได้เลย\n\n[ปัญหาที่พบ / Issues]\nโขลกพริกกับกระเทียมหยาบๆ แล้วตั้งกระทะใส่น้ำมัน ผัดพริกกระเทียมไฟกลางให้หอมฟุ้ง\nใส่เนื้อสัตว์ลงไปผัดให้รวนจนเกือบสุก\nปรุงรสด้วยซอสหอยนางรม ซีอิ๊วขาว น้ำปลา และน้ำตาลนิดหน่อย (เติมน้ำเปล่าหรือซีอิ๊วดำได้ตามชอบ)\nเร่งไฟแรงแล้วผัดคลุกเคล้าให้ซอสเข้าเนื้อและแห้งกำลังดี\nใส่ใบกะเพราลงไปผัดเร็วๆ แค่พอสลดแล้วรีบปิดเตา\nตักราดข้าวสวยร้อนๆ กินคู่กับไข่ดาวกรอบๆ ได้เลย	service	\N	2026-11-27 10:51:22.723+07	2026-11-27 11:01:43.914+07	0.17	0.00	0.00	300.00	0.00	[]	\N	\N	\N	\N	submitted	\N	\N	2026-11-27 11:26:10.407194+07	2026-11-27 11:26:10.407194+07	1becbc4e-3577-4c25-994d-65be2f6ad328	d2acc1a8-7602-4129-8ed0-e14782df9486	f	field
a5ff634c-c0dc-4cfe-8ad2-eef943b02219	a5ff634c-c0dc-4cfe-8ad2-eef943b02219	2026-11-27 16:09:39.081+07	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	8eb4a019-9508-4874-8168-5b3e4704fada	\N	\N	\N	นี่คือรายงานพร้อม Log ละเอียดสำหรับส่งให้เพื่อนฝั่ง Backend ครับ:\n\n    ============================================================\n    EMS Mobile App -> Backend Integration Diagnostic Log\n    Date     : 2026-11-27 15:07 - 15:50 (+07:00)\n    Base URL : https://api.cirrusmarine.site/api/v1/ems\n    Account  : Jirawat Janjobtam (employeeCode: 260831, Role: Admin)\n    Screen   : Earnings & Leave -> Pay Estimate (3D Pay Card Details)\n    ============================================================\n\n    [1] อาการที่พบในแอปมือถือ\n    - หลังบัตร 3D Pay Card แสดง:\n        BASE SALARY  : NOT SET\n        DEPARTMENT   : NOT PROVIDED\n        EMPLOYMENT   : NOT PROVIDED\n        START DATE   : NOT PROVIDED\n    - สูตรคำนวณค่าแรงตกไปใช้เรทสำรอง Fixed Daily Wage (THB 300.00 / 8H = 37.50/hr)\n      แทนสูตรฐานเงินเดือน (salary / 30 / 8)\n\n    [2] ผลตรวจ Route จริงบน https://api.cirrusmarine.site/api/v1/ems\n    (ยิง GET แบบไม่มี token เพื่อเช็กว่า route ใดมีจริง: 401 = มี route, 404 = ไม่มี route)\n      GET /auth/me                       -> 401 (มี route)\n      GET /compensation                  -> 401 (มี route)\n      GET /payroll                       -> 401 (มี route)\n      GET /payroll/my-config             -> 401 (ไปชน wildcard @Get('payroll/:id'))\n      GET /payroll/nonexistent-xyz-123   -> 401 (ยืนยันว่าเป็น wildcard :id)\n      GET /payroll-components            -> 401 (มี route)\n      GET /employees                     -> 404 (ไม่มี route)\n      GET /employees/me                  -> 404 (ไม่มี route)\n      GET /hr/employees                  -> 404 (ไม่มี route)\n      GET /salary                        -> 404 (ไม่มี route)\n\n    [3] Backend Error Log ที่เกิดขึ้นก่อนหน้า (แก้ฝั่งแอปไม่ให้ยิงแล้ว)\n      Request: GET /api/v1/ems/payroll/my-config\n      Query  : SELECT ... FROM "hr"."payroll_records" "PayrollRecord"\n               WHERE (("PayrollRecord"."id" = $1)) LIMIT 1 -- PARAMETERS: ["my-config"]\n      Error  : invalid input syntax for type uuid: "my-config"\n      Status : ฝั่งแอปแก้ให้ข้าม /payroll/my-config บนเซิร์ฟเวอร์จริงเรียบร้อยแล้ว\n\n    [4] สาเหตุที่ข้อมูล 4 ช่องไม่ขึ้นในแอป\n    1. GET /api/v1/ems/auth/me ส่งกลับมาเฉพาะ:\n       user.id (core.users.id), user.name, user.email, user.employeeCode ("260831")\n       แต่ไม่ได้ส่งฟิลด์จาก core.employees อีก 5 ตัว:\n       - employeeId (core.employees.id)\n       - salary\n       - department\n       - employmentType\n       - startDate\n    2. แอปไม่สามารถเรียก GET /employees หรือ /employees/me ได้เพราะเป็น 404\n    3. เมื่อแอปไปดึง GET /compensation เพื่อหาฐานเงินเดือน แอปมีแค่ user.id (core.users.id)\n       แต่ตาราง hr.compensation ผูกด้วย employee_id (core.employees.id) จึงจับคู่ไม่ได้\n       (หรือบัญชีนี้ยังไม่มีแถวใน hr.compensation)\n\n    [5] วิธีแก้ไขฝั่ง Backend (auth.service.ts -> GET /api/v1/ems/auth/me)\n    ในจุดที่ query core.employees ด้วย user_id (ที่ดึง employee_code อยู่แล้ว)\n    เพิ่มการ SELECT คอลัมน์:\n      id              -> employeeId\n      salary          -> salary (number)\n      department      -> department (string)\n      employment_type -> employmentType (string)\n      start_date      -> startDate (YYYY-MM-DD)\n\n    ตัวอย่าง JSON Response ที่ฝั่งแอปมือถือรองรับไว้แล้ว:\n    {\n      "user": {\n        "id": "<core.users.id>",\n        "employeeId": "<core.employees.id>",\n        "name": "Jirawat Janjobtam",\n        "email": "...",\n        "employeeCode": "260831",\n        "salary": 18000,\n        "department": "Engineering",\n        "employmentType": "full_time",\n        "startDate": "2026-10-06"\n      },\n      "roles": ["Admin"],\n      "permissions": [...]\n    }	service	\N	2026-11-27 16:08:57.114+07	2026-11-27 16:09:10.845+07	0.00	0.00	0.00	300.00	0.00	[]	\N	\N	\N	\N	submitted	\N	\N	2026-11-27 16:09:39.082534+07	2026-11-27 16:09:39.082534+07	1becbc4e-3577-4c25-994d-65be2f6ad328	00ebb5c4-9d6b-419c-9341-dea801cfac47	f	field
3f6427ae-437b-42f6-80e0-7992916bda1f	3f6427ae-437b-42f6-80e0-7992916bda1f	2026-11-27 16:27:53.803+07	1becbc4e-3577-4c25-994d-65be2f6ad328	\N	06b2fd69-bf7e-4e73-985d-fd3bf182f539	\N	\N	\N	ild split release APK ลง emulator-5554 ใหม่อยู่ครับ รอสักครู่ครับเดี๋ยวแจ้งผลครับ\n\n  เรียบร้อยแล้วครับ — เชื่อม GET /compensation เป็น fallback ใน lib/services/payroll_service.dart:207-386 และส่งข้อมูลต่อเข้าหน้า\n  lib/screens/earnings_trial_tab.dart:74-98 แล้ว:\n\n  สิ่งที่ทำงานตอนนี้\n\n  • เมื่อ /payroll/my-config บนเซิร์ฟเวอร์จริงไม่เปิดใช้ แอปจะไปดึงรายการจาก GET /compensation แล้วจับคู่กับ userId / employeeId / employeeCode ของพนักงานที่ล็อกอินอยู่\n  • อ่าน baseSalary / hourlyRate (รองรับทั้งแบบรายเดือน salary, รายชั่วโมง hourly, รายวัน daily) รวมถึง department, employmentType, startDate ถ้า Backend\n  ส่งมาใน employee object\n  • เอาไปแสดงบนหลังบัตร 3D Pay Card และคำนวณด้วยสูตร ฐานเงินเดือน ÷ 30 วัน ÷ 8 ชม. อัตโนมัติ\n\n  ผลตรวจและการทดสอบ\n\n  • F:\\bin\\flutter.bat analyze --no-fatal-infos: 0 errors, 0 warnings\n  • test/payroll_management_test.dart + test/work_trial_screen_test.dart: ผ่านครบ 10/10 เคส (รวมเทสต์ fallback ไป GET /compensation)\n  • Build split release APK (app-arm64-v8a-release.apk 22.0 MB, app-armeabi-v7a-release.apk 20.1 MB, app-x86_64-release.apk 23.4 MB)\n  และติดตั้งเปิดใช้งานบน emulator-5554 เรียบร้อย\n  • อัปเดต TASK_STATUS.md แล้วครับ\n\n  ลองเปิดแท็บ Pay & Leave บน emulator ดูได้เลยครับ! (หากยังขึ้น NOT SET อยู่ แปลว่าบัญชีนั้นยังไม่มีแถวข้อมูลใน hr.compensation หรือสิทธิ์ user ทั่วไปถูกบล็อกจาก GET\n  /compensation ครับ)\n\n────────────────────────────────────────────────────────────\n> ทำไมข้อมูลนี้ บังไม่มา\n  ▸ 📎 1 image(s) (103 KB)  (ctrl+o to expand)\n\n▸ Thought for 16s, 945 tokens\n\n  ที่หลังบัตร 3D ยังขึ้น NOT SET / NOT PROVIDED เป็นเพราะ 2 สาเหตุนี้ครับ:\n\n  1. ID คนละตาราง (core.users.id ≠ core.employees.id):\n      • ข้อมูลที่ /auth/me ส่งให้แอปมีแค่ id (core.users.id) กับ employeeCode (260831) — ไม่มี employeeId (core.employees.id)\n      • ถ้า GET /compensation ส่งมาแค่ employeeId โดยไม่ได้แนบ userId หรือ employeeCode มาด้วย แอปจะจับคู่ไม่เจอว่าแถวไหนเป็นของบัญชีนี้\n  2. ข้อมูลทั้ง 4 ช่อง (salary, department, employment_type, start_date) อยู่ที่ตาราง core.employees:\n      • บนเซิร์ฟเวอร์จริงตอนนี้ /employees ยังเป็น 404 และ /auth/me ดึงจาก core.employees มาส่งให้แค่ employeeCode อย่างเดียว ยังไม่ได้ส่งอีก 4 คอลัมน์นั้นกลับมา\n\n\n  วิธีแก้ที่จบขาด 100% (เร็วสุดและได้ครบทั้ง 4 ช่อง)\n\n  ให้เพื่อนฝั่ง Backend เพิ่ม 4 คอลัมน์นี้ลงใน query เดิมของ GET /api/v1/ems/auth/me (ตรงที่ดึง employee_code จาก core.employees อยู่แล้ว):\n\n  • salary\n  • department\n  • employmentType\n  • startDate\n\n  พอเพื่อนเพิ่ม 4 ฟิลด์นี้ใน /auth/me แล้ว แอปจะดึงขึ้นหลังบัตร 3D ครบทั้ง 4 ช่อง และคำนวณจากฐานเงินเดือนจริงให้ ทุกตำแหน่ง (Admin / Office / ช่าง)\n  ทันทีโดยไม่ต้องแก้ฝั่งแอปเลยครับ!\n\n────────────────────────────────────────────────────────────\n> แก้ตรงเราไม่ได้หรอ\n\n▸ Thought for 8s, 300 tokens\n\n  แก้เฉพาะฝั่งเราไม่ได้ครับ เพราะแอปมือถือไม่ได้ต่อ PostgreSQL โดยตรง แอปจะเห็นเฉพาะข้อมูลที่ API ของเซิร์ฟเวอร์ส่งกลับมาให้เท่านั้น\n\n  จากที่เช็กเซิร์ฟเวอร์จริง api.cirrusmarine.site เมื่อกี้:\n\n  • /employees, /employees/me, /hr/employees, /salary → ตอบ 404 (ไม่มีเส้นให้แอปไปดึงตาราง core.employees)\n  • /auth/me → ส่งกลับมาแค่ id, name, email, employeeCode, roles (ไม่ได้ส่ง salary, department, employmentType, startDate)\n\n  ฝั่งแอปเราเตรียมโค้ดรอรับ 4 ฟิลด์นี้ไว้ครบหมดแล้วครับ — แค่เพื่อนฝั่ง Backend เพิ่ม 4 ฟิลด์นี้ใน /auth/me เมื่อไหร่ หลังบัตร 3D\n  และสูตรคำนวณเงินเดือนในแอปจะขึ้นข้อมูลจริงทันทีโดยไม่ต้องแก้หรือลงแอปใหม่เลยครับ!\n\n────────────────────────────────────────────────────────────\n> ขอปัญหาแบบภาษาคน\n\n  เอาแบบเข้าใจง่ายๆ เลยนะครับ:\n\n  เปรียบเทียบง่ายๆ:\n\n  • ฐานข้อมูล (Backend) = ห้องเก็บแฟ้มประวัติพนักงาน (มีครบทั้ง เงินเดือน, แผนก, ประเภทการจ้าง, วันเริ่มงาน)\n  • แอปมือถือ (ฝั่งเรา) = พนักงานที่ยืนรอรับเอกสารหน้าเคาน์เตอร์ (เตรียมช่องแสดงผล + เครื่องคิดเลขไว้ครบแล้ว)\n  • API (/auth/me) = คนหยิบเอกสารส่งให้หน้าเคาน์เตอร์\n\n  ปัญหาคือ:\n  ตอนนี้คนหยิบเอกสาร (Backend) หยิบส่งมาให้แอปแค่ ชื่อ กับ รหัสพนักงาน แต่ ไม่ได้หยิบใบเงินเดือน แผนก ประเภทการจ้าง และวันเริ่มงาน ส่งมาด้วย\n\n  แอปเลยได้กระดาษเปล่าใน 4 ช่องนั้น → ก็เลยต้องขึ้นว่า "ยังไม่ตั้งค่า / ไม่มีข้อมูล" และคำนวณด้วยเรทสำรอง 300 บาท/วัน ไปก่อน\n\n  ทางแก้:\n  แค่บอกเพื่อนฝั่ง Backend ว่า "ช่วยหยิบ 4 ช่องนี้ (เงินเดือน, แผนก, ประเภทการจ้าง, วันเริ่มงาน) ส่งมาพร้อมกับข้อมูลตอนล็อกอิน (/auth/me) ด้วย" — พอเพื่อนส่งมา\n  แอปเราจะโชว์ข้อมูลจริงและคิดเงินเดือนจริงให้เองทันทีเลยครับ!\n\n────────────────────────────────────────────────────────────\n> ไหนมีตรงไหนนี่นำฐานข้อมูลมาปรับได้อีกบ้า\n\n▸ Thought for 14s, 576 tokens\n\n  แยกให้ชัดเป็น 2 กลุ่ม ครับ — กลุ่มแรกคือข้อมูลที่ Backend ส่งมาให้แอปอยู่แล้ววันนี้ (ทำได้ทันทีไม่ต้องรอเพื่อน) กับกลุ่มที่ต้องรอเพื่อนเปิดเพิ่ม:\n\n  1. ทำได้ทันทีวันนี้เลย (API ส่งข้อมูลมาอยู่แล้ว)\n\n  1. ประวัติซ่อมเก่าของเรือลำนั้น (Vessel History) ในหน้า Job Details ของช่าง:\n      • แอปมีข้อมูล /work-orders + /technician-reports + /vessels อยู่แล้ว\n      • พอช่างเปิดดูงานของเรือ (เช่น PUNN) สามารถโชว์ "รายงานซ่อมครั้งก่อนๆ ของเรือลำนี้" ด้านล่างได้เลย ช่างจะได้รู้ประวัติอาการเก่าก่อนลงมือซ่อม\n  2. เน้นงานด่วน & งานใกล้ครบกำหนดใน All Job Codes:\n      • /work-orders ส่ง priority (urgent/high) กับวันกำหนด (schedule) มาอยู่แล้ว — ทำป้ายสีแดง/ส้มเด่นๆ สำหรับงานด่วน และเตือนงานที่เลยกำหนดหรือใกล้ครบกำหนดได้ทันที    \n  3. การ์ดสรุปผลงานช่างในหน้า Job & Report History:\n      • ทำแถบสรุป 2–3 ช่องด้านบน (สไตล์เดียวกับหน้า History ที่เพิ่งทำ) เช่น งานทั้งหมด / ส่งรายงานแล้ว / เวลารวมหน้างาน (ชม.) จาก work_sessions ที่ดึงมาอยู่แล้ว\n\n\n  2. รอเพื่อน Backend ส่งเพิ่ม (ฝั่งแอปเตรียมไว้พร้อมแล้ว)\n\n  4. เงินเดือน, แผนก, ประเภทการจ้าง, วันเริ่มงาน (บนหลังบัตร 3D + คำนวณค่าแรงจริง) → รอเพื่อนเพิ่ม 4 ฟิลด์ใน /auth/me\n  5. รายการหักจริง (ค่าที่พัก/ประกันสังคม/ประกันงาน) → รอเพื่อนรัน sql/001_employee_payroll_items.sql + เปิด 6 endpoints ใน sql/PAYROLL_API_SPEC.md\n\n  สนใจทำข้อ 1, 2 หรือ 3 ต่อเลย หรือจะให้ commit & push งานทั้งหมดวันนี้ขึ้น GitHub ก่อนดีครับ?\n\n────────────────────────────────────────────────────────────\n> แค่นี้หรอ\n\n○ Thought for 8.1s (Query dismissal indicates potential incompleteness in the previous data presentation. Probing API route definitions for unex...)\n● Ran ($base = "https://api.cirrusmarine.site/api/v1/ems" foreach ($p in @("/projects", "/vessels", "/assets", "/customers"...) (ctrl+o to expand)\n\n▸ Thought for 13s, 547 tokens\n\n  ผมลองเช็กสแกนทุกโมดูลบนเซิร์ฟเวอร์จริง api.cirrusmarine.site ให้แล้วครับ โมดูลที่ Backend เปิด API ไว้จริงตอนนี้มีทั้งหมดนี้:	service	\N	2026-11-27 16:27:26.29+07	2026-11-27 16:27:40.053+07	0.00	0.00	0.00	300.00	0.00	[]	\N	\N	\N	\N	submitted	\N	\N	2026-11-27 16:27:53.804353+07	2026-11-27 16:27:53.804353+07	1becbc4e-3577-4c25-994d-65be2f6ad328	3ac41c7d-bdac-48cb-8087-cdf97adfe6dc	f	field
9b0e2d50-062e-4228-847d-0384ea4fb9e6	9b0e2d50-062e-4228-847d-0384ea4fb9e6	2026-11-28 08:51:33.633+07	80882333-58a6-492c-8b04-e26d4e8ad3be	\N	8eb4a019-9508-4874-8168-5b3e4704fada	\N	\N	\N	กระเพราหมูกรอบพิเศษ ไข่ดาว\n\n[ปัญหาที่พบ / Issues]\nบิสมินลา\n\n[งานค้างต่อ / Recommendations]\nกินข้าว	service	\N	2026-11-28 08:49:59.717+07	2026-11-28 08:50:37.858+07	0.01	0.00	0.00	300.00	0.00	[]	\N	\N	\N	\N	submitted	\N	\N	2026-11-28 08:51:33.634521+07	2026-11-28 08:51:33.634521+07	80882333-58a6-492c-8b04-e26d4e8ad3be	987624b8-52bd-4ace-8c3f-85903a24c12c	f	field
\.


--
-- Data for Name: work_orders; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.work_orders (id, number, title, description, type, priority, status, asset_id, project_id, assigned_to, requested_by, schedule_start, completed_date, estimated_hours, actual_hours, estimated_cost, actual_cost, notes, created_at, updated_at, created_by, schedule_end, billable, job_system, work_nature, work_type_id) FROM stdin;
8eb4a019-9508-4874-8168-5b3e4704fada	WO-000018	ซ่อมtest		other	medium	in_progress	\N	1a804f51-7fcd-4ee5-8394-b35b3c34e332	\N	\N	2026-12-02	\N	\N	\N	\N	\N		2026-11-27 16:08:34.424764+07	2026-11-28 14:29:44.110851+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-12-05	t	\N	\N	b26c2eed-af8b-4198-b6bf-32fa7c49d401
4c13d2b5-4052-4432-8adf-cee62a2feffb	WO-000017	TestTechnical		other	medium	completed	\N	01fd6dcf-fe31-4b85-8af3-fa476785791a	\N	\N	2026-12-01	\N	\N	\N	\N	\N		2026-11-27 10:49:17.864587+07	2026-11-27 16:03:39.87154+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-12-02	t	\N	\N	a5145800-a09e-4d44-802f-7b38d08e6427
06b2fd69-bf7e-4e73-985d-fd3bf182f539	WO-000019	test dragon		other	medium	open	\N	9ecab1c2-fd1f-4a9b-b09b-32c2daf715a2	\N	\N	2026-11-28	\N	\N	\N	\N	\N		2026-11-27 16:25:32.829927+07	2026-11-27 16:26:50.02888+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-30	t	\N	\N	b26c2eed-af8b-4198-b6bf-32fa7c49d401
68cbb232-6d89-4d07-abaa-37b83df97cb7	0	0		repair	medium	open	\N	fb1802f2-c645-4b0f-a314-92c77b8d02bb	\N	\N	2026-10-07	\N	\N	\N	\N	\N		2026-10-09 13:57:12.859861+07	2026-10-09 13:57:12.859861+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	2026-11-03	f	\N	\N	\N
\.


--
-- Data for Name: work_types; Type: TABLE DATA; Schema: operations; Owner: postgres
--

COPY operations.work_types (id, code, name, created_at, updated_at) FROM stdin;
2dedbd47-7350-40de-9c71-c874dffe42db	0	Others	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
b26c2eed-af8b-4198-b6bf-32fa7c49d401	1	Electrical/Electronic	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
1113be2a-4ab4-441f-a763-08ff856fd6ca	2	Generator/Power	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
a5145800-a09e-4d44-802f-7b38d08e6427	3	Water Maker	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
c63e3617-ba64-4ae3-964a-f40187a1735e	4	Plumbing	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
41c54857-cb2e-4e18-a48b-8fe353f9cf4a	5	Cooling	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
29d8f491-afa7-4721-b763-a6218951a8f2	6	Cleaning	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
3c83b467-9e69-4e27-9165-958461b3fdb0	7	Engine Room/Pumps/Auxiliary	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07
\.


--
-- Data for Name: kpi_goals; Type: TABLE DATA; Schema: performance; Owner: postgres
--

COPY performance.kpi_goals (id, title, description, category, metric_type, unit, target_value, current_value, start_date, end_date, frequency, assigned_to, project_id, status, milestones, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: client_access_tokens; Type: TABLE DATA; Schema: portal; Owner: postgres
--

COPY portal.client_access_tokens (id, client_id, token, label, is_active, expires_at, view_count, last_viewed_at, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: client_feedback; Type: TABLE DATA; Schema: portal; Owner: postgres
--

COPY portal.client_feedback (id, access_token_id, client_id, message, rating, sender_name, sender_email, created_at) FROM stdin;
\.


--
-- Data for Name: purchase_order_lines; Type: TABLE DATA; Schema: procurement; Owner: postgres
--

COPY procurement.purchase_order_lines (id, purchase_order_id, item_id, description, quantity, unit_price, quantity_received) FROM stdin;
\.


--
-- Data for Name: purchase_orders; Type: TABLE DATA; Schema: procurement; Owner: postgres
--

COPY procurement.purchase_orders (id, number, supplier_id, status, order_date, expected_date, received_date, currency, subtotal, tax_rate, project_id, awarded_from_quote_request_id, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: quote_request_lines; Type: TABLE DATA; Schema: procurement; Owner: postgres
--

COPY procurement.quote_request_lines (id, quote_request_id, item_id, description, quantity, unit, target_price) FROM stdin;
\.


--
-- Data for Name: quote_requests; Type: TABLE DATA; Schema: procurement; Owner: postgres
--

COPY procurement.quote_requests (id, request_number, title, description, deadline, status, currency, project_id, awarded_supplier_id, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: supplier_quote_lines; Type: TABLE DATA; Schema: procurement; Owner: postgres
--

COPY procurement.supplier_quote_lines (id, supplier_quote_id, quote_request_line_id, description, quantity, unit, unit_price, notes) FROM stdin;
\.


--
-- Data for Name: supplier_quotes; Type: TABLE DATA; Schema: procurement; Owner: postgres
--

COPY procurement.supplier_quotes (id, quote_request_id, supplier_id, status, submitted_at, valid_until, subtotal, tax_rate, delivery_days, payment_terms, rating, review_notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: procurement; Owner: postgres
--

COPY procurement.suppliers (id, name, contact_name, email, phone, website, address, city, country, category, status, tax_id, payment_terms, rating, notes, created_at, updated_at, created_by, abbreviation) FROM stdin;
cc305cbd-7b14-469e-90ff-f8a9a1b228a4	x	\N	\N	\N	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-10-06 15:22:29.620859+07	2026-10-06 15:22:29.620859+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	\N
\.


--
-- Data for Name: project_vessel_backfill_1788544000000; Type: TABLE DATA; Schema: projects; Owner: postgres
--

COPY projects.project_vessel_backfill_1788544000000 (project_id, vessel_id) FROM stdin;
42ecf02d-ed8a-4a03-99ca-85802796756c	e11fe357-c01f-45ee-a269-f5bd990d9411
01117663-a917-405e-8df4-9e5d13adb0e2	a027fb55-1769-457a-80da-3ad80710a6bf
9ecab1c2-fd1f-4a9b-b09b-32c2daf715a2	f01537a9-a09d-4d2c-90a7-c916f5068f54
1a47030a-b44f-47d6-80e1-bca193d51b52	709bbed1-1849-4447-bd51-d6364bee880a
41dfe729-edae-404d-ba0c-8fc961eee372	02a19100-12b7-4614-a7c5-bf22ec07662f
fb1802f2-c645-4b0f-a314-92c77b8d02bb	f07c4c68-39da-445d-a992-ce7b54496490
d6fa0293-72d1-497d-9672-7631da622650	bd62a9d7-56fd-436f-bbf3-33b955f772c7
7b4c3546-e5d3-4b37-a4dd-ccd66dd03f2a	c6703b23-cd51-40cf-983d-62d4a4238467
ce0111e1-d973-498e-82b2-1cf486e2661b	d3e6166c-5044-4a9d-b054-5a17bd40a967
\.


--
-- Data for Name: projects; Type: TABLE DATA; Schema: projects; Owner: postgres
--

COPY projects.projects (id, name, description, status, priority, color, start_date, due_date, budget, client_id, created_at, updated_at, created_by, vessel_id, berth_arrival_date, berth_departure_date, port_name, owner_name) FROM stdin;
a44bc14a-1903-41f3-8f1d-1c884b588fe5	Cysnus 1		active	medium	#0f766e	2026-12-02	2026-12-05	\N	9e9a38d7-301f-43c8-b63d-4a9991f7d982	2026-11-27 14:20:54.067812+07	2026-11-28 08:33:21.180112+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	c1e9cb4f-4866-413f-a165-d0e7a7b99af1	2026-11-27	2026-12-15	Ao Po Grand Marina	
1a804f51-7fcd-4ee5-8394-b35b3c34e332	wind of test		planning	high	#0f766e	2026-12-01	2026-12-06	50000.00	d20089f9-01e3-4ee7-ad41-a06fe266aa59	2026-11-27 16:07:31.684886+07	2026-11-28 08:34:01.765932+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	a027fb55-1769-457a-80da-3ad80710a6bf	2026-12-01	2026-12-06	Ao Po Grand Marina	test
9ecab1c2-fd1f-4a9b-b09b-32c2daf715a2	Blue Dragonfly		on_hold	medium	#3366ff	2026-10-12	2026-11-13	\N	d20089f9-01e3-4ee7-ad41-a06fe266aa59	2026-10-13 08:47:06.164976+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	f01537a9-a09d-4d2c-90a7-c916f5068f54	\N	\N	\N	\N
1a47030a-b44f-47d6-80e1-bca193d51b52	Lady Luck		planning	medium	#3366ff	\N	\N	\N	e36e1e2b-8576-41b1-b217-2e74ca53187f	2026-10-07 15:34:48.215108+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	709bbed1-1849-4447-bd51-d6364bee880a	\N	\N	\N	\N
41dfe729-edae-404d-ba0c-8fc961eee372	Fontain Pajot (FP41)		planning	medium	#06b6d4	2026-09-29	2027-01-31	\N	8844c25a-c40e-4b16-a462-e581cd0e0796	2026-09-29 07:53:29.951155+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	02a19100-12b7-4614-a7c5-bf22ec07662f	\N	\N	\N	\N
fb1802f2-c645-4b0f-a314-92c77b8d02bb	Moonligt	Coco Pier Ao Makham.\nThe Aircon did not work for 10years, because no generator. It was originally installed by your company.\n\nStep1: check if can make Aircon running (with shore power)\n\nStep2: check 2nd hand generator and if good, install on the boat and make the full system working\n\nasap\n\nGenerator located in Koh Siree	planning	urgent	#f59e0b	2026-10-07	\N	\N	f918a721-23e9-4786-bb74-f69ec97e4875	2026-10-07 16:53:03.852826+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	f07c4c68-39da-445d-a992-ce7b54496490	\N	\N	\N	\N
d6fa0293-72d1-497d-9672-7631da622650	Mr.Don		planning	medium	#3366ff	2026-09-30	\N	\N	f9379c14-9435-4f6e-945c-05c5b6ae61c3	2026-11-02 13:14:25.80194+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	bd62a9d7-56fd-436f-bbf3-33b955f772c7	\N	\N	\N	\N
7b4c3546-e5d3-4b37-a4dd-ccd66dd03f2a	S/V OHANA		planning	medium	#3366ff	\N	\N	\N	15f93e5e-e841-479d-b388-27e1427cebb3	2026-10-08 10:16:29.099358+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	c6703b23-cd51-40cf-983d-62d4a4238467	\N	\N	\N	\N
ce0111e1-d973-498e-82b2-1cf486e2661b	K.Yuree		planning	medium	#3366ff	\N	\N	\N	40501b33-438a-4c9d-8356-4bcbdc3746e8	2026-11-03 14:30:00.628219+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	d3e6166c-5044-4a9d-b054-5a17bd40a967	\N	\N	\N	\N
42ecf02d-ed8a-4a03-99ca-85802796756c	Punn	test	planning	medium	#3366ff	\N	\N	50000.00	d2bd8492-25ff-490b-ba1d-9494e1e92c0f	2026-10-08 12:52:13.041777+07	2026-11-25 14:34:48.929072+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	e11fe357-c01f-45ee-a269-f5bd990d9411	\N	\N	\N	\N
01117663-a917-405e-8df4-9e5d13adb0e2	Wind of Change		planning	medium	#3366ff	\N	\N	5000.00	\N	2026-10-09 14:28:44.73121+07	2026-11-26 08:47:32.903123+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	a027fb55-1769-457a-80da-3ad80710a6bf	\N	\N	\N	\N
01fd6dcf-fe31-4b85-8af3-fa476785791a	testforpun		on_hold	medium	#0f766e	2026-12-01	2026-12-10	60000.00	d20089f9-01e3-4ee7-ad41-a06fe266aa59	2026-11-27 10:31:18.540608+07	2026-11-27 10:31:18.540608+07	81c34f06-18d1-45cc-9216-2a5f94e50fab	e11fe357-c01f-45ee-a269-f5bd990d9411	2026-11-30	2026-12-18		test
\.


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: projects; Owner: postgres
--

COPY projects.tasks (id, project_id, title, description, status, priority, due_date, assignee, sort_order, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: time_entries; Type: TABLE DATA; Schema: projects; Owner: postgres
--

COPY projects.time_entries (id, description, project_id, task_id, category, start_time, end_time, billable, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: vessels; Type: TABLE DATA; Schema: projects; Owner: postgres
--

COPY projects.vessels (id, name, created_at, updated_at, created_by) FROM stdin;
e11fe357-c01f-45ee-a269-f5bd990d9411	Punn	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
a027fb55-1769-457a-80da-3ad80710a6bf	Wind of Change	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
f01537a9-a09d-4d2c-90a7-c916f5068f54	Blue Dragonfly	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
709bbed1-1849-4447-bd51-d6364bee880a	Lady Luck	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
f07c4c68-39da-445d-a992-ce7b54496490	Moonligt	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
bd62a9d7-56fd-436f-bbf3-33b955f772c7	Mr.Don	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
c6703b23-cd51-40cf-983d-62d4a4238467	S/V OHANA	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
d3e6166c-5044-4a9d-b054-5a17bd40a967	K.Yuree	2026-11-23 07:38:11.823462+07	2026-11-23 07:38:11.823462+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
02a19100-12b7-4614-a7c5-bf22ec07662f	Fautain Pajot (FP41)	2026-11-23 07:38:11.823462+07	2026-11-23 10:42:38.272757+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
c1e9cb4f-4866-413f-a165-d0e7a7b99af1	Cygnus	2026-11-27 14:16:13.814391+07	2026-11-27 14:17:25.586574+07	81c34f06-18d1-45cc-9216-2a5f94e50fab
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.schema_migrations (id, "timestamp", name) FROM stdin;
1	1788484990000	InitialSchema1788484990000
2	1788486000000	EmployeeWorkManagementAndPayroll1788486000000
3	1788488000000	TeamMemberEmailUnique1788488000000
4	1788489000000	AttendanceLeavePayrollEngine1788489000000
5	1788490000000	AttendanceLogCompletion1788490000000
6	1788491000000	NormalizationPass1788491000000
7	1788492000000	TechnicianJobAttendance1788492000000
8	1788493000000	WorkOrderProjectSchedule1788493000000
9	1788494000000	UserAuthentication1788494000000
10	1788495000000	TechnicianReportDateTime1788495000000
11	1788496000000	WorkSessionJobStatusHistory1788496000000
12	1788497000000	AttendanceCheckoutType1788497000000
13	1788498000000	JobPartUsageAttribution1788498000000
14	1788499000000	WorkAssignmentsPermissionModule1788499000000
15	1788500000000	StockMovementWorkOrderAndActor1788500000000
16	1788501000000	JobPartWarehouseIntegration1788501000000
17	1788502000000	JobPartWorkSession1788502000000
18	1788503000000	PermissionGuardRolloutGaps1788503000000
19	1788504000000	RecomputeWorkOrderStatus1788504000000
20	1788505000000	AutoAssignOnAdHocCheckIn1788505000000
21	1788506000000	JobPartsSubmitLockGap1788506000000
22	1788507000000	AccessScopeAndPermissionDomain1788507000000
23	1788508000000	ReportKindAndOfficeReportDecoupling1788508000000
24	1788509000000	SuchadaScheduleCorrectionAndFixtureCleanup1788509000000
25	1788510000000	AdoptWorkTimeMigration1788510000000
26	1788511000000	SuchadaScheduleCorrectionRetry1788511000000
27	1788512000000	InventorySysPermissionCodes1788512000000
28	1788513000000	DeviceScansFingerprintModule1788513000000
29	1788514000000	CoreUsersMergeStage1Columns1788514000000
30	1788515000000	CoreUsersMergeStage2NoLoginRows1788515000000
31	1788516000000	CoreUsersMergeStage3RepointForeignKeys1788516000000
32	1788517000000	CoreUsersMergeStage4EmployeeColumns1788517000000
33	1788518000000	CoreUsersMergeStage5TeamMembersView1788518000000
34	1788519000000	OneUserColumnPerLinkPartACollapseDuplicates1788519000000
35	1788520000000	OneUserColumnPerLinkPartBRenameTeamMember1788520000000
36	1788521000000	NormalizePersonNameCopies1788521000000
37	1788522000000	TeamMembersDeletePermission1788522000000
38	1788523000000	LinkScansByEmployeeCodeRetireDeviceUserMap1788523000000
39	1788524000000	UserAccessDeletePermission1788524000000
40	1788525000000	CoreUsersUsernameRedesign1788525000000
41	1788526000000	RestoreAccessScope1788526000000
42	1788527000000	FormalizeEmployeesAndDeviceScansSource1788527000000
43	1788528000000	DeviceScansLeaveOvertime1788528000000
44	1788529000000	DeviceScansPhotoStorageKey1788529000000
45	1788530000000	SalesReviseAction1788530000000
46	1788531000000	SalesRevisePermission1788531000000
47	1788532000000	QuotationRevisionLink1788532000000
48	1788533000000	UserSessionInvalidation1788533000000
49	1788534000000	InventoryRedesignDropLegacy1788534000000
50	1788535000000	InventoryRedesignPartMaster1788535000000
51	1788536000000	InventoryRedesignLotsAndReceiving1788536000000
52	1788537000000	InventoryRedesignStockLedger1788537000000
53	1788538000000	InventoryRedesignRequests1788538000000
54	1788539000000	InventoryReviewColumns1788539000000
55	1788540000000	InventoryLotsAndSuppliers1788540000000
56	1788541000000	InventoryStockAdjustments1788541000000
57	1788542000000	ProjectVessels1788542000000
58	1788543000000	WorkOrderPhase2Schema1788543000000
59	1788544000000	ProjectVesselBackfill1788544000000
60	1788545000000	QuotationVessel1788545000000
61	1788546000000	CompaniesToCore1788546000000
\.


--
-- Data for Name: invoice_lines; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.invoice_lines (id, invoice_id, item_id, description, quantity, unit_price, sort_order, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.invoices (id, number, status, client_id, client_name, client_email, client_address, issue_date, due_date, subtotal, discount_type, discount_value, tax_rate, currency, project_id, recurring_template_id, scheduled_job_id, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.payments (id, invoice_id, amount, payment_date, method, reference, notes, reverses_payment_id, journal_entry_id, created_at, created_by) FROM stdin;
\.


--
-- Data for Name: quotation_external_groups; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.quotation_external_groups (id, quotation_id, source_type, source_name, country, currency, exchange_rate, shipping_cost, import_tax, estimated_delivery, warranty, installation_included, contains_stock_items, purchase_order_id, po_number_snapshot, shipment_ref, sort_order, notes, created_at, updated_at, exchange_rate_date, brand, group_title, delivery_not_mentioned, shipping_cost_fc, import_tax_percent, transfer_fee, actual_exchange_rate, buffer_percent) FROM stdin;
\.


--
-- Data for Name: quotation_external_parts; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.quotation_external_parts (id, group_id, part_name, qty, unit, unit_cost, unit_cost_thb, markup_percent, unit_price, unit_weight, has_stock_portion, stock_qty, sort_order, notes, created_at, updated_at, price_before_vat, vat_rate, vat_amount, import_tax_percent, import_tax_amount, transfer_fee, vat_percent) FROM stdin;
\.


--
-- Data for Name: quotation_lines; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.quotation_lines (id, quotation_id, item_id, description, quantity, unit_price, sort_order, created_at, updated_at, line_type, unit, brand, part_no, unit_cost, unit_cost_foreign, currency, exchange_rate, markup_percent, external_group_id, external_part_id, ctl_key, line_notes, price_includes_vat) FROM stdin;
\.


--
-- Data for Name: quotations; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.quotations (id, number, client_id, issue_date, valid_until, status, subtotal, discount_type, discount_value, tax_rate, discount_amount, tax_amount, total, currency, notes, terms, converted_to_invoice_id, project_id, created_at, updated_at, created_by, external_groups, ctl_items, parts_subtotal, shipping_total, import_tax_total, ctl_total, sent_at, accepted_at, description, location, company_id, revised_from_id, vessel_id) FROM stdin;
\.


--
-- Data for Name: recurring_invoice_template_lines; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.recurring_invoice_template_lines (id, template_id, item_id, description, quantity, unit_price, sort_order) FROM stdin;
\.


--
-- Data for Name: recurring_invoice_templates; Type: TABLE DATA; Schema: sales; Owner: postgres
--

COPY sales.recurring_invoice_templates (id, name, client_id, client_name, client_email, client_address, frequency, start_date, end_date, next_due_date, due_days, status, subtotal, tax_rate, currency, generated_count, last_generated_date, notes, created_at, updated_at, created_by) FROM stdin;
\.


--
-- Data for Name: alert_log; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.alert_log (id, event_id, item_id, warehouse_id, recipient_user_id, quantity_on_hand, reorder_point, delivery_status, attempt_count, detected_at, sent_at, last_error) FROM stdin;
\.


--
-- Data for Name: auth_login_attempts; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.auth_login_attempts (email_hash, failed_attempts, locked_until, updated_at) FROM stdin;
\.


--
-- Data for Name: auth_sessions; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.auth_sessions (id, user_id, access_token_hash, refresh_token_hash, access_expires_at, refresh_expires_at, revoked_at, created_at) FROM stdin;
\.


--
-- Data for Name: requisition_items; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.requisition_items (id, requisition_id, item_id, quantity_issued, quantity_returned, quantity_consumed, unit_cost, status, movement_id, created_at) FROM stdin;
\.


--
-- Data for Name: requisitions; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.requisitions (id, requisition_no, warehouse_id, borrower_name, department, reason, expected_return_date, evidence_photo_url, status, performed_by, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: return_items; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.return_items (id, return_id, requisition_item_id, item_id, quantity_returned, condition, movement_id, notes, created_at) FROM stdin;
\.


--
-- Data for Name: returns; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.returns (id, return_no, requisition_id, returner_name, actual_return_date, days_difference, evidence_photo_url, received_by, notes, created_at) FROM stdin;
\.


--
-- Data for Name: sale_items; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.sale_items (id, sale_id, item_id, quantity, unit_price, subtotal, movement_id, created_at) FROM stdin;
\.


--
-- Data for Name: sales; Type: TABLE DATA; Schema: stock_app; Owner: postgres
--

COPY stock_app.sales (id, sale_no, warehouse_id, customer_name, customer_phone, customer_tax_id, customer_address, total_amount, payment_method, sold_by, notes, created_at) FROM stdin;
\.


--
-- Name: lot_no_seq; Type: SEQUENCE SET; Schema: inventory; Owner: postgres
--

SELECT pg_catalog.setval('inventory.lot_no_seq', 1, false);


--
-- Name: work_order_number_seq; Type: SEQUENCE SET; Schema: operations; Owner: postgres
--

SELECT pg_catalog.setval('operations.work_order_number_seq', 20, true);


--
-- Name: schema_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.schema_migrations_id_seq', 61, true);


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
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- Name: company_bank_accounts company_bank_accounts_pkey; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.company_bank_accounts
    ADD CONSTRAINT company_bank_accounts_pkey PRIMARY KEY (id);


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
-- Name: companies uq_companies_barcode_letter; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.companies
    ADD CONSTRAINT uq_companies_barcode_letter UNIQUE (barcode_letter);


--
-- Name: companies uq_companies_code; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.companies
    ADD CONSTRAINT uq_companies_code UNIQUE (code);


--
-- Name: company_bank_accounts uq_company_bank_accounts_company_account; Type: CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.company_bank_accounts
    ADD CONSTRAINT uq_company_bank_accounts_company_account UNIQUE (company_id, account_no);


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
-- Name: work_session_segments work_session_segments_pkey; Type: CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_session_segments
    ADD CONSTRAINT work_session_segments_pkey PRIMARY KEY (id);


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
-- Name: brands brands_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.brands
    ADD CONSTRAINT brands_pkey PRIMARY KEY (id);


--
-- Name: item_categories item_categories_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_categories
    ADD CONSTRAINT item_categories_pkey PRIMARY KEY (id);


--
-- Name: items items_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_pkey PRIMARY KEY (id);


--
-- Name: lot_lines lot_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lot_lines
    ADD CONSTRAINT lot_lines_pkey PRIMARY KEY (id);


--
-- Name: lots lots_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lots
    ADD CONSTRAINT lots_pkey PRIMARY KEY (id);


--
-- Name: part_price_log part_price_log_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.part_price_log
    ADD CONSTRAINT part_price_log_pkey PRIMARY KEY (id);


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
-- Name: return_lines return_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.return_lines
    ADD CONSTRAINT return_lines_pkey PRIMARY KEY (id);


--
-- Name: returns returns_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.returns
    ADD CONSTRAINT returns_pkey PRIMARY KEY (id);


--
-- Name: sale_lines sale_lines_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.sale_lines
    ADD CONSTRAINT sale_lines_pkey PRIMARY KEY (id);


--
-- Name: sales sales_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.sales
    ADD CONSTRAINT sales_pkey PRIMARY KEY (id);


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
-- Name: stock_ledger stock_ledger_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_pkey PRIMARY KEY (id);


--
-- Name: stock_reservations stock_reservations_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_reservations
    ADD CONSTRAINT stock_reservations_pkey PRIMARY KEY (id);


--
-- Name: units units_pkey; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.units
    ADD CONSTRAINT units_pkey PRIMARY KEY (id);


--
-- Name: item_categories uq_item_categories_abbreviation; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_categories
    ADD CONSTRAINT uq_item_categories_abbreviation UNIQUE (abbreviation);


--
-- Name: item_categories uq_item_categories_code; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.item_categories
    ADD CONSTRAINT uq_item_categories_code UNIQUE (code);


--
-- Name: items uq_items_stock_code; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT uq_items_stock_code UNIQUE (stock_code);


--
-- Name: lots uq_lots_lot_no; Type: CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lots
    ADD CONSTRAINT uq_lots_lot_no UNIQUE (lot_no);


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
-- Name: work_types work_types_code_key; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_types
    ADD CONSTRAINT work_types_code_key UNIQUE (code);


--
-- Name: work_types work_types_name_key; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_types
    ADD CONSTRAINT work_types_name_key UNIQUE (name);


--
-- Name: work_types work_types_pkey; Type: CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_types
    ADD CONSTRAINT work_types_pkey PRIMARY KEY (id);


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
-- Name: project_vessel_backfill_1788544000000 project_vessel_backfill_1788544000000_pkey; Type: CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.project_vessel_backfill_1788544000000
    ADD CONSTRAINT project_vessel_backfill_1788544000000_pkey PRIMARY KEY (project_id);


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
-- Name: vessels vessels_pkey; Type: CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.vessels
    ADD CONSTRAINT vessels_pkey PRIMARY KEY (id);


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
-- Name: alert_log alert_log_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.alert_log
    ADD CONSTRAINT alert_log_pkey PRIMARY KEY (id);


--
-- Name: auth_login_attempts auth_login_attempts_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.auth_login_attempts
    ADD CONSTRAINT auth_login_attempts_pkey PRIMARY KEY (email_hash);


--
-- Name: auth_sessions auth_sessions_access_token_hash_key; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.auth_sessions
    ADD CONSTRAINT auth_sessions_access_token_hash_key UNIQUE (access_token_hash);


--
-- Name: auth_sessions auth_sessions_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.auth_sessions
    ADD CONSTRAINT auth_sessions_pkey PRIMARY KEY (id);


--
-- Name: auth_sessions auth_sessions_refresh_token_hash_key; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.auth_sessions
    ADD CONSTRAINT auth_sessions_refresh_token_hash_key UNIQUE (refresh_token_hash);


--
-- Name: requisition_items requisition_items_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.requisition_items
    ADD CONSTRAINT requisition_items_pkey PRIMARY KEY (id);


--
-- Name: requisitions requisitions_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.requisitions
    ADD CONSTRAINT requisitions_pkey PRIMARY KEY (id);


--
-- Name: requisitions requisitions_requisition_no_key; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.requisitions
    ADD CONSTRAINT requisitions_requisition_no_key UNIQUE (requisition_no);


--
-- Name: return_items return_items_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.return_items
    ADD CONSTRAINT return_items_pkey PRIMARY KEY (id);


--
-- Name: returns returns_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.returns
    ADD CONSTRAINT returns_pkey PRIMARY KEY (id);


--
-- Name: returns returns_return_no_key; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.returns
    ADD CONSTRAINT returns_return_no_key UNIQUE (return_no);


--
-- Name: sale_items sale_items_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.sale_items
    ADD CONSTRAINT sale_items_pkey PRIMARY KEY (id);


--
-- Name: sales sales_pkey; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.sales
    ADD CONSTRAINT sales_pkey PRIMARY KEY (id);


--
-- Name: sales sales_sale_no_key; Type: CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.sales
    ADD CONSTRAINT sales_sale_no_key UNIQUE (sale_no);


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
-- Name: idx_companies_name; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_companies_name ON core.companies USING btree (name);


--
-- Name: idx_departments_code; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX idx_departments_code ON core.departments USING btree (code);


--
-- Name: idx_departments_company_id; Type: INDEX; Schema: core; Owner: postgres
--

CREATE INDEX idx_departments_company_id ON core.departments USING btree (company_id);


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
-- Name: uq_company_bank_accounts_one_default; Type: INDEX; Schema: core; Owner: postgres
--

CREATE UNIQUE INDEX uq_company_bank_accounts_one_default ON core.company_bank_accounts USING btree (company_id) WHERE is_default;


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
-- Name: idx_attendance_records_employee_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_attendance_records_employee_date ON hr.attendance_records USING btree (employee_id, date);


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
-- Name: idx_company_holidays_date; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_company_holidays_date ON hr.company_holidays USING btree (holiday_date);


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
-- Name: idx_payroll_calc_snapshots_record; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_payroll_calc_snapshots_record ON hr.payroll_calculation_snapshots USING btree (payroll_record_id);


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
-- Name: idx_segments_one_open_per_session; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE UNIQUE INDEX idx_segments_one_open_per_session ON hr.work_session_segments USING btree (work_session_id) WHERE (ended_at IS NULL);


--
-- Name: idx_segments_session; Type: INDEX; Schema: hr; Owner: postgres
--

CREATE INDEX idx_segments_session ON hr.work_session_segments USING btree (work_session_id);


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
-- Name: idx_inventory_item_categories_name; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_item_categories_name ON inventory.item_categories USING btree (name);


--
-- Name: idx_inventory_items_part_code; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE UNIQUE INDEX idx_inventory_items_part_code ON inventory.items USING btree (part_code) WHERE (part_code IS NOT NULL);


--
-- Name: idx_inventory_lot_lines_lot_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_lot_lines_lot_id ON inventory.lot_lines USING btree (lot_id);


--
-- Name: idx_inventory_lot_lines_part_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_lot_lines_part_id ON inventory.lot_lines USING btree (part_id);


--
-- Name: idx_inventory_part_price_log_part_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_part_price_log_part_id ON inventory.part_price_log USING btree (part_id);


--
-- Name: idx_inventory_requisition_lines_requisition_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_requisition_lines_requisition_id ON inventory.requisition_lines USING btree (requisition_id);


--
-- Name: idx_inventory_return_lines_requisition_line_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_return_lines_requisition_line_id ON inventory.return_lines USING btree (requisition_line_id);


--
-- Name: idx_inventory_return_lines_return_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_return_lines_return_id ON inventory.return_lines USING btree (return_id);


--
-- Name: idx_inventory_sale_lines_sale_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_sale_lines_sale_id ON inventory.sale_lines USING btree (sale_id);


--
-- Name: idx_inventory_stock_adjustment_lines_adjustment_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_adjustment_lines_adjustment_id ON inventory.stock_adjustment_lines USING btree (adjustment_id);


--
-- Name: idx_inventory_stock_ledger_lot_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_ledger_lot_id ON inventory.stock_ledger USING btree (lot_id);


--
-- Name: idx_inventory_stock_ledger_part_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_ledger_part_id ON inventory.stock_ledger USING btree (part_id);


--
-- Name: idx_inventory_stock_ledger_source; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_ledger_source ON inventory.stock_ledger USING btree (source_document_type, source_document_id);


--
-- Name: idx_inventory_stock_reservations_lot_id; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_reservations_lot_id ON inventory.stock_reservations USING btree (lot_id);


--
-- Name: idx_inventory_stock_reservations_source; Type: INDEX; Schema: inventory; Owner: postgres
--

CREATE INDEX idx_inventory_stock_reservations_source ON inventory.stock_reservations USING btree (source_type, source_line_id);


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
-- Name: alert_log_event_item_recipient_uq; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE UNIQUE INDEX alert_log_event_item_recipient_uq ON stock_app.alert_log USING btree (event_id, item_id, recipient_user_id);


--
-- Name: alert_log_item_detected_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX alert_log_item_detected_idx ON stock_app.alert_log USING btree (item_id, detected_at);


--
-- Name: auth_sessions_user_access_expiry_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX auth_sessions_user_access_expiry_idx ON stock_app.auth_sessions USING btree (user_id, access_expires_at);


--
-- Name: requisition_items_item_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX requisition_items_item_idx ON stock_app.requisition_items USING btree (item_id);


--
-- Name: requisition_items_req_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX requisition_items_req_idx ON stock_app.requisition_items USING btree (requisition_id);


--
-- Name: requisitions_borrower_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX requisitions_borrower_idx ON stock_app.requisitions USING btree (borrower_name);


--
-- Name: requisitions_status_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX requisitions_status_idx ON stock_app.requisitions USING btree (status);


--
-- Name: return_items_req_item_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX return_items_req_item_idx ON stock_app.return_items USING btree (requisition_item_id);


--
-- Name: return_items_return_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX return_items_return_idx ON stock_app.return_items USING btree (return_id);


--
-- Name: returns_actual_date_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX returns_actual_date_idx ON stock_app.returns USING btree (actual_return_date);


--
-- Name: returns_requisition_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX returns_requisition_idx ON stock_app.returns USING btree (requisition_id);


--
-- Name: sale_items_item_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX sale_items_item_idx ON stock_app.sale_items USING btree (item_id);


--
-- Name: sale_items_sale_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX sale_items_sale_idx ON stock_app.sale_items USING btree (sale_id);


--
-- Name: sales_created_at_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX sales_created_at_idx ON stock_app.sales USING btree (created_at);


--
-- Name: sales_customer_idx; Type: INDEX; Schema: stock_app; Owner: postgres
--

CREATE INDEX sales_customer_idx ON stock_app.sales USING btree (customer_name);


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
-- Name: companies trg_companies_touch_dependent_items; Type: TRIGGER; Schema: core; Owner: postgres
--

CREATE TRIGGER trg_companies_touch_dependent_items AFTER UPDATE ON core.companies FOR EACH ROW EXECUTE FUNCTION core.companies_touch_dependent_items();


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
-- Name: work_sessions trg_work_sessions_set_updated_at; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_work_sessions_set_updated_at BEFORE UPDATE ON hr.work_sessions FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: working_schedules trg_working_schedule_append_only; Type: TRIGGER; Schema: hr; Owner: postgres
--

CREATE TRIGGER trg_working_schedule_append_only BEFORE DELETE OR UPDATE ON hr.working_schedules FOR EACH ROW EXECUTE FUNCTION hr.reject_working_schedule_mutation();


--
-- Name: brands trg_brands_touch_dependent_items; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_brands_touch_dependent_items AFTER UPDATE ON inventory.brands FOR EACH ROW EXECUTE FUNCTION inventory.brands_touch_dependent_items();


--
-- Name: items trg_inventory_items_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_inventory_items_set_updated_at BEFORE UPDATE ON inventory.items FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: warehouses trg_inventory_warehouses_set_updated_at; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_inventory_warehouses_set_updated_at BEFORE UPDATE ON inventory.warehouses FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


--
-- Name: item_categories trg_item_categories_touch_dependent_items; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_item_categories_touch_dependent_items AFTER UPDATE ON inventory.item_categories FOR EACH ROW EXECUTE FUNCTION inventory.item_categories_touch_dependent_items();


--
-- Name: items trg_items_log_price_change; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_items_log_price_change AFTER UPDATE ON inventory.items FOR EACH ROW EXECUTE FUNCTION inventory.items_log_price_change();


--
-- Name: items trg_items_normalize_part_code; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_items_normalize_part_code BEFORE INSERT OR UPDATE ON inventory.items FOR EACH ROW EXECUTE FUNCTION inventory.items_normalize_part_code();


--
-- Name: items trg_items_set_stock_code; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_items_set_stock_code BEFORE INSERT OR UPDATE ON inventory.items FOR EACH ROW EXECUTE FUNCTION inventory.items_set_stock_code();


--
-- Name: lot_lines trg_lot_lines_post_ledger; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_lot_lines_post_ledger AFTER INSERT ON inventory.lot_lines FOR EACH ROW EXECUTE FUNCTION inventory.lot_lines_post_ledger();


--
-- Name: requisition_lines trg_requisition_lines_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisition_lines_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.requisition_lines FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_requisition_line();


--
-- Name: requisition_lines trg_requisition_lines_reserve; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisition_lines_reserve AFTER INSERT ON inventory.requisition_lines FOR EACH ROW EXECUTE FUNCTION inventory.requisition_lines_reserve();


--
-- Name: requisitions trg_requisitions_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisitions_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.requisitions FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_header();


--
-- Name: requisitions trg_requisitions_on_status_change; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_requisitions_on_status_change BEFORE UPDATE ON inventory.requisitions FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.requisitions_on_status_change();


--
-- Name: return_lines trg_return_lines_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_return_lines_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.return_lines FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_return_line();


--
-- Name: return_lines trg_return_lines_check_ownership; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_return_lines_check_ownership BEFORE INSERT ON inventory.return_lines FOR EACH ROW EXECUTE FUNCTION inventory.return_lines_check_ownership();


--
-- Name: returns trg_returns_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_returns_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.returns FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_header();


--
-- Name: returns trg_returns_on_status_change; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_returns_on_status_change BEFORE UPDATE ON inventory.returns FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.returns_on_status_change();


--
-- Name: sale_lines trg_sale_lines_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sale_lines_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.sale_lines FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_sale_line();


--
-- Name: sale_lines trg_sale_lines_reserve; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sale_lines_reserve AFTER INSERT ON inventory.sale_lines FOR EACH ROW EXECUTE FUNCTION inventory.sale_lines_reserve();


--
-- Name: sales trg_sales_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sales_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.sales FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_header();


--
-- Name: sales trg_sales_on_status_change; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sales_on_status_change BEFORE UPDATE ON inventory.sales FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.sales_on_status_change();


--
-- Name: stock_adjustments trg_stock_adjustment_lifecycle; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_adjustment_lifecycle BEFORE DELETE OR UPDATE ON inventory.stock_adjustments FOR EACH ROW EXECUTE FUNCTION inventory.guard_stock_adjustment_lifecycle();


--
-- Name: stock_adjustment_lines trg_stock_adjustment_lines_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_adjustment_lines_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.stock_adjustment_lines FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_adjustment_line();


--
-- Name: stock_adjustment_lines trg_stock_adjustment_lines_release_reservations; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_adjustment_lines_release_reservations AFTER DELETE ON inventory.stock_adjustment_lines FOR EACH ROW EXECUTE FUNCTION inventory.release_adjustment_reservations();


--
-- Name: stock_adjustment_lines trg_stock_adjustment_lines_reserve; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_adjustment_lines_reserve AFTER INSERT ON inventory.stock_adjustment_lines FOR EACH ROW EXECUTE FUNCTION inventory.stock_adjustment_lines_reserve();


--
-- Name: stock_adjustments trg_stock_adjustments_block_approved_mutation; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_adjustments_block_approved_mutation BEFORE DELETE OR UPDATE ON inventory.stock_adjustments FOR EACH ROW EXECUTE FUNCTION inventory.block_mutation_of_approved_header();


--
-- Name: stock_adjustments trg_stock_adjustments_on_status_change; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_adjustments_on_status_change BEFORE UPDATE ON inventory.stock_adjustments FOR EACH ROW WHEN ((new.status IS DISTINCT FROM old.status)) EXECUTE FUNCTION inventory.stock_adjustments_on_status_change();


--
-- Name: stock_ledger trg_stock_ledger_append_only; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_stock_ledger_append_only BEFORE DELETE OR UPDATE ON inventory.stock_ledger FOR EACH ROW EXECUTE FUNCTION inventory.reject_stock_ledger_mutation();


--
-- Name: stock_adjustments trg_sync_adjustment_created_by; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sync_adjustment_created_by BEFORE INSERT OR UPDATE ON inventory.stock_adjustments FOR EACH ROW EXECUTE FUNCTION inventory.sync_adjustment_created_by();


--
-- Name: stock_adjustment_lines trg_sync_adjustment_line_part_id; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sync_adjustment_line_part_id BEFORE INSERT OR UPDATE ON inventory.stock_adjustment_lines FOR EACH ROW EXECUTE FUNCTION inventory.sync_adjustment_line_part_id();


--
-- Name: items trg_sync_items_compat; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sync_items_compat BEFORE INSERT OR UPDATE ON inventory.items FOR EACH ROW EXECUTE FUNCTION inventory.sync_items_compat_cols();


--
-- Name: stock_ledger trg_sync_stock_ledger_compat; Type: TRIGGER; Schema: inventory; Owner: postgres
--

CREATE TRIGGER trg_sync_stock_ledger_compat BEFORE INSERT ON inventory.stock_ledger FOR EACH ROW EXECUTE FUNCTION inventory.sync_stock_ledger_compat_cols();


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
-- Name: work_types trg_work_types_set_updated_at; Type: TRIGGER; Schema: operations; Owner: postgres
--

CREATE TRIGGER trg_work_types_set_updated_at BEFORE UPDATE ON operations.work_types FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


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
-- Name: vessels trg_vessels_set_updated_at; Type: TRIGGER; Schema: projects; Owner: postgres
--

CREATE TRIGGER trg_vessels_set_updated_at BEFORE UPDATE ON projects.vessels FOR EACH ROW EXECUTE FUNCTION core.set_updated_at();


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
-- Name: company_bank_accounts company_bank_accounts_company_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.company_bank_accounts
    ADD CONSTRAINT company_bank_accounts_company_id_fkey FOREIGN KEY (company_id) REFERENCES core.companies(id) ON DELETE RESTRICT;


--
-- Name: departments departments_company_id_fkey; Type: FK CONSTRAINT; Schema: core; Owner: postgres
--

ALTER TABLE ONLY core.departments
    ADD CONSTRAINT departments_company_id_fkey FOREIGN KEY (company_id) REFERENCES core.companies(id) ON DELETE RESTRICT;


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
-- Name: work_session_segments work_session_segments_created_by_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_session_segments
    ADD CONSTRAINT work_session_segments_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: work_session_segments work_session_segments_user_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_session_segments
    ADD CONSTRAINT work_session_segments_user_id_fkey FOREIGN KEY (user_id) REFERENCES core.users(id);


--
-- Name: work_session_segments work_session_segments_work_session_id_fkey; Type: FK CONSTRAINT; Schema: hr; Owner: postgres
--

ALTER TABLE ONLY hr.work_session_segments
    ADD CONSTRAINT work_session_segments_work_session_id_fkey FOREIGN KEY (work_session_id) REFERENCES hr.work_sessions(id);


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
-- Name: items items_brand_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_brand_id_fkey FOREIGN KEY (brand_id) REFERENCES inventory.brands(id);


--
-- Name: items items_category_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_category_id_fkey FOREIGN KEY (category_id) REFERENCES inventory.item_categories(id) ON DELETE RESTRICT;


--
-- Name: items items_company_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_company_id_fkey FOREIGN KEY (company_id) REFERENCES core.companies(id) ON DELETE RESTRICT;


--
-- Name: items items_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: items items_unit_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES inventory.units(id) ON DELETE RESTRICT;


--
-- Name: items items_updated_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.items
    ADD CONSTRAINT items_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES core.users(id);


--
-- Name: lot_lines lot_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lot_lines
    ADD CONSTRAINT lot_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.lots(id) ON DELETE CASCADE;


--
-- Name: lot_lines lot_lines_part_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lot_lines
    ADD CONSTRAINT lot_lines_part_id_fkey FOREIGN KEY (part_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: lots lots_received_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lots
    ADD CONSTRAINT lots_received_by_fkey FOREIGN KEY (received_by) REFERENCES core.users(id);


--
-- Name: lots lots_supplier_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lots
    ADD CONSTRAINT lots_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES procurement.suppliers(id) ON DELETE SET NULL;


--
-- Name: lots lots_updated_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.lots
    ADD CONSTRAINT lots_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES core.users(id);


--
-- Name: part_price_log part_price_log_part_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.part_price_log
    ADD CONSTRAINT part_price_log_part_id_fkey FOREIGN KEY (part_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: part_price_log part_price_log_updated_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.part_price_log
    ADD CONSTRAINT part_price_log_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES core.users(id);


--
-- Name: requisition_lines requisition_lines_part_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_part_id_fkey FOREIGN KEY (part_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: requisition_lines requisition_lines_requisition_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisition_lines
    ADD CONSTRAINT requisition_lines_requisition_id_fkey FOREIGN KEY (requisition_id) REFERENCES inventory.requisitions(id) ON DELETE CASCADE;


--
-- Name: requisitions requisitions_requested_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisitions
    ADD CONSTRAINT requisitions_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES core.users(id);


--
-- Name: requisitions requisitions_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.requisitions
    ADD CONSTRAINT requisitions_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id);


--
-- Name: return_lines return_lines_requisition_line_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.return_lines
    ADD CONSTRAINT return_lines_requisition_line_id_fkey FOREIGN KEY (requisition_line_id) REFERENCES inventory.requisition_lines(id) ON DELETE RESTRICT;


--
-- Name: return_lines return_lines_return_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.return_lines
    ADD CONSTRAINT return_lines_return_id_fkey FOREIGN KEY (return_id) REFERENCES inventory.returns(id) ON DELETE CASCADE;


--
-- Name: returns returns_returned_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.returns
    ADD CONSTRAINT returns_returned_by_fkey FOREIGN KEY (returned_by) REFERENCES core.users(id);


--
-- Name: returns returns_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.returns
    ADD CONSTRAINT returns_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id);


--
-- Name: sale_lines sale_lines_part_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.sale_lines
    ADD CONSTRAINT sale_lines_part_id_fkey FOREIGN KEY (part_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: sale_lines sale_lines_sale_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.sale_lines
    ADD CONSTRAINT sale_lines_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES inventory.sales(id) ON DELETE CASCADE;


--
-- Name: sales sales_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.sales
    ADD CONSTRAINT sales_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


--
-- Name: sales sales_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.sales
    ADD CONSTRAINT sales_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id);


--
-- Name: stock_adjustment_lines stock_adjustment_lines_adjustment_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_adjustment_id_fkey FOREIGN KEY (adjustment_id) REFERENCES inventory.stock_adjustments(id) ON DELETE CASCADE;


--
-- Name: stock_adjustment_lines stock_adjustment_lines_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.lots(id) ON DELETE RESTRICT;


--
-- Name: stock_adjustment_lines stock_adjustment_lines_part_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustment_lines
    ADD CONSTRAINT stock_adjustment_lines_part_id_fkey FOREIGN KEY (part_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_adjustments stock_adjustments_created_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustments
    ADD CONSTRAINT stock_adjustments_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: stock_adjustments stock_adjustments_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_adjustments
    ADD CONSTRAINT stock_adjustments_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES core.users(id);


--
-- Name: stock_ledger stock_ledger_actor_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_actor_fkey FOREIGN KEY (actor) REFERENCES core.users(id);


--
-- Name: stock_ledger stock_ledger_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.lots(id) ON DELETE RESTRICT;


--
-- Name: stock_ledger stock_ledger_part_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_ledger
    ADD CONSTRAINT stock_ledger_part_id_fkey FOREIGN KEY (part_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


--
-- Name: stock_reservations stock_reservations_lot_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_reservations
    ADD CONSTRAINT stock_reservations_lot_id_fkey FOREIGN KEY (lot_id) REFERENCES inventory.lots(id) ON DELETE RESTRICT;


--
-- Name: stock_reservations stock_reservations_part_id_fkey; Type: FK CONSTRAINT; Schema: inventory; Owner: postgres
--

ALTER TABLE ONLY inventory.stock_reservations
    ADD CONSTRAINT stock_reservations_part_id_fkey FOREIGN KEY (part_id) REFERENCES inventory.items(id) ON DELETE RESTRICT;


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
-- Name: work_orders work_orders_work_type_id_fkey; Type: FK CONSTRAINT; Schema: operations; Owner: postgres
--

ALTER TABLE ONLY operations.work_orders
    ADD CONSTRAINT work_orders_work_type_id_fkey FOREIGN KEY (work_type_id) REFERENCES operations.work_types(id) ON DELETE RESTRICT;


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
-- Name: projects projects_vessel_id_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.projects
    ADD CONSTRAINT projects_vessel_id_fkey FOREIGN KEY (vessel_id) REFERENCES projects.vessels(id) ON DELETE RESTRICT;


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
-- Name: vessels vessels_created_by_fkey; Type: FK CONSTRAINT; Schema: projects; Owner: postgres
--

ALTER TABLE ONLY projects.vessels
    ADD CONSTRAINT vessels_created_by_fkey FOREIGN KEY (created_by) REFERENCES core.users(id);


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
    ADD CONSTRAINT fk_quotations_company FOREIGN KEY (company_id) REFERENCES core.companies(id) ON UPDATE CASCADE ON DELETE RESTRICT;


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
-- Name: quotations quotations_project_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT quotations_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects.projects(id);


--
-- Name: quotations quotations_revised_from_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT quotations_revised_from_id_fkey FOREIGN KEY (revised_from_id) REFERENCES sales.quotations(id) ON DELETE SET NULL;


--
-- Name: quotations quotations_vessel_id_fkey; Type: FK CONSTRAINT; Schema: sales; Owner: postgres
--

ALTER TABLE ONLY sales.quotations
    ADD CONSTRAINT quotations_vessel_id_fkey FOREIGN KEY (vessel_id) REFERENCES projects.vessels(id) ON DELETE RESTRICT;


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
-- Name: alert_log alert_log_item_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.alert_log
    ADD CONSTRAINT alert_log_item_id_fk FOREIGN KEY (item_id) REFERENCES inventory.items(id);


--
-- Name: alert_log alert_log_recipient_user_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.alert_log
    ADD CONSTRAINT alert_log_recipient_user_id_fk FOREIGN KEY (recipient_user_id) REFERENCES core.users(id);


--
-- Name: alert_log alert_log_warehouse_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.alert_log
    ADD CONSTRAINT alert_log_warehouse_id_fk FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id);


--
-- Name: auth_sessions auth_sessions_user_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.auth_sessions
    ADD CONSTRAINT auth_sessions_user_id_fk FOREIGN KEY (user_id) REFERENCES core.users(id) ON DELETE CASCADE;


--
-- Name: requisition_items requisition_items_item_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.requisition_items
    ADD CONSTRAINT requisition_items_item_id_fk FOREIGN KEY (item_id) REFERENCES inventory.items(id);


--
-- Name: requisition_items requisition_items_requisition_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.requisition_items
    ADD CONSTRAINT requisition_items_requisition_id_fk FOREIGN KEY (requisition_id) REFERENCES stock_app.requisitions(id) ON DELETE CASCADE;


--
-- Name: requisitions requisitions_performed_by_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.requisitions
    ADD CONSTRAINT requisitions_performed_by_fk FOREIGN KEY (performed_by) REFERENCES core.users(id);


--
-- Name: requisitions requisitions_warehouse_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.requisitions
    ADD CONSTRAINT requisitions_warehouse_id_fk FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id);


--
-- Name: return_items return_items_item_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.return_items
    ADD CONSTRAINT return_items_item_id_fk FOREIGN KEY (item_id) REFERENCES inventory.items(id);


--
-- Name: return_items return_items_requisition_item_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.return_items
    ADD CONSTRAINT return_items_requisition_item_id_fk FOREIGN KEY (requisition_item_id) REFERENCES stock_app.requisition_items(id);


--
-- Name: return_items return_items_return_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.return_items
    ADD CONSTRAINT return_items_return_id_fk FOREIGN KEY (return_id) REFERENCES stock_app.returns(id) ON DELETE CASCADE;


--
-- Name: returns returns_received_by_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.returns
    ADD CONSTRAINT returns_received_by_fk FOREIGN KEY (received_by) REFERENCES core.users(id);


--
-- Name: returns returns_requisition_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.returns
    ADD CONSTRAINT returns_requisition_id_fk FOREIGN KEY (requisition_id) REFERENCES stock_app.requisitions(id);


--
-- Name: sale_items sale_items_item_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.sale_items
    ADD CONSTRAINT sale_items_item_id_fk FOREIGN KEY (item_id) REFERENCES inventory.items(id);


--
-- Name: sale_items sale_items_sale_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.sale_items
    ADD CONSTRAINT sale_items_sale_id_fk FOREIGN KEY (sale_id) REFERENCES stock_app.sales(id) ON DELETE CASCADE;


--
-- Name: sales sales_sold_by_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.sales
    ADD CONSTRAINT sales_sold_by_fk FOREIGN KEY (sold_by) REFERENCES core.users(id);


--
-- Name: sales sales_warehouse_id_fk; Type: FK CONSTRAINT; Schema: stock_app; Owner: postgres
--

ALTER TABLE ONLY stock_app.sales
    ADD CONSTRAINT sales_warehouse_id_fk FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id);


--
-- Name: SCHEMA inventory; Type: ACL; Schema: -; Owner: postgres
--

GRANT USAGE ON SCHEMA inventory TO stock_adjuster;


--
-- Name: SCHEMA stock_app; Type: ACL; Schema: -; Owner: postgres
--

GRANT USAGE ON SCHEMA stock_app TO stock_adjuster;


--
-- Name: TABLE items; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT SELECT ON TABLE inventory.items TO stock_adjuster;


--
-- Name: TABLE stock_ledger; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT INSERT ON TABLE inventory.stock_ledger TO stock_adjuster;


--
-- Name: TABLE stock_reservations; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE inventory.stock_reservations TO stock_adjuster;


--
-- Name: TABLE stock_adjustment_lines; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT SELECT,UPDATE ON TABLE inventory.stock_adjustment_lines TO stock_adjuster;


--
-- Name: TABLE stock_adjustments; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT SELECT,UPDATE ON TABLE inventory.stock_adjustments TO stock_adjuster;


--
-- Name: TABLE stock_balances; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT SELECT,INSERT,UPDATE ON TABLE inventory.stock_balances TO stock_adjuster;


--
-- Name: TABLE warehouse_locations; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT SELECT ON TABLE inventory.warehouse_locations TO stock_adjuster;


--
-- Name: TABLE stock_location_balances; Type: ACL; Schema: inventory; Owner: postgres
--

GRANT SELECT,INSERT,UPDATE ON TABLE inventory.stock_location_balances TO stock_adjuster;


--
-- PostgreSQL database dump complete
--

\unrestrict t4c9eFm3GinNZcNaDMHubuBWaF7tzRp7WqMEq8PkFKbCtmRSNvc2J7k7AHW4aLW

