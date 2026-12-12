# SMART RETAIL BUSINESS INTELLIGENCE SYSTEM (SRBIS)

## SOFTWARE REQUIREMENTS SPECIFICATION (SRS) — SECTION 5: BUSINESS RULES

**Version:** 1.0  
**Date:** December 2026  

---

## 5.1 Overview

Business rules (`BR-001` – `BR-120`) establish the conditions, restrictions, validation procedures, and operational policies that SRBIS must enforce at the backend and database layers.

| Section | Module / Domain | Rule Range | Total |
| :--- | :--- | :--- | ---: |
| 5.2 | Business Registration and Tenant Management | BR-001 – BR-007 | 7 |
| 5.3 | User and Access Management | BR-008 – BR-016 | 9 |
| 5.4 | Product and Barcode Management | BR-017 – BR-025 | 9 |
| 5.5 | Point of Sale (POS) | BR-026 – BR-050 | 25 |
| 5.6 | Inventory Management | BR-051 – BR-064 | 14 |
| 5.7 | Branch Transfer | BR-065 – BR-073 | 9 |
| 5.8 | Supplier and Procurement | BR-074 – BR-085 | 12 |
| 5.9 | Financial and Reporting | BR-086 – BR-095 | 10 |
| 5.10 | Artificial Intelligence and Analytics | BR-096 – BR-108 | 13 |
| 5.11 | Notifications and Audit | BR-109 – BR-115 | 7 |
| 5.12 | General Business Rules | BR-116 – BR-120 | 5 |
| **Total** | **All Business Rules** | **BR-001 – BR-120** | **120** |

---

## 5.2 Fundamental Operating Principles (Section 5.13)

| Area | Main Business Principle |
| :--- | :--- |
| Tenant management | Every supermarket business has isolated data (`BR-001`–`BR-007`). |
| Branch management | Every branch belongs to exactly one tenant; active tenants require at least one branch (`BR-004`–`BR-005`). |
| User management | Every operation requires authentication, RBAC, branch authorization, and separation of duties (`BR-008`–`BR-016`). |
| Product management | Products require unique SKU/barcode per tenant, valid non-negative pricing, and soft deactivation (`BR-017`–`BR-025`). |
| POS | Sales must pass stock, pricing, discount, and payment validation, with idempotency and transaction atomicity (`BR-026`–`BR-050`). |
| Inventory | Every stock change must be backed by an immutable stock movement record (`BR-051`–`BR-064`). |
| Stock transfers | Transfers are restricted to branches within the same tenant and tracked from draft to completion (`BR-065`–`BR-073`). |
| Procurement | Purchase orders and receiving follow approval workflows, support partial deliveries, and preserve historical purchase costs (`BR-074`–`BR-085`). |
| Finance | RWF default currency, decimal precision, consistent revenue/COGS/gross profit definitions (`BR-086`–`BR-095`). |
| AI | Predictions and anomalies are decision-support only, require human review, and must never block core operations (`BR-096`–`BR-108`). |
| Notifications & Audit | Authorized notification delivery and immutable audit trails for sensitive operations (`BR-109`–`BR-115`). |
| Rule Enforcement | Critical business rules are enforced in the backend and database, never solely in the frontend (`BR-116`–`BR-120`). |
