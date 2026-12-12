# SMART RETAIL BUSINESS INTELLIGENCE SYSTEM (SRBIS)

## SOFTWARE REQUIREMENTS SPECIFICATION (SRS) — SECTION 4: NON-FUNCTIONAL REQUIREMENTS

**Version:** 1.0  
**Date:** December 2026  

---

## 4.1 Introduction

Non-functional requirements (`NFR-001` – `NFR-108`) define the quality attributes, performance expectations, security standards, operational conditions, and technical characteristics that SRBIS must satisfy.

### Priority Classification

| Priority | Description |
| :--- | :--- |
| **Must** | Essential quality requirement that the system must satisfy. |
| **Should** | Important quality requirement that should be implemented where practical. |
| **Could** | Additional quality improvement that may be implemented in future releases. |

---

## 4.2 Requirement Categories Summary

| Section | Category | Requirement Range | Total |
| :--- | :--- | :--- | ---: |
| 4.2 | Performance Requirements | NFR-001 – NFR-010 | 10 |
| 4.3 | Security Requirements | NFR-011 – NFR-027 | 17 |
| 4.4 | Reliability and Availability Requirements | NFR-028 – NFR-039 | 12 |
| 4.5 | Scalability Requirements | NFR-040 – NFR-047 | 8 |
| 4.6 | Usability and Accessibility Requirements | NFR-048 – NFR-057 | 10 |
| 4.7 | Maintainability Requirements | NFR-058 – NFR-068 | 11 |
| 4.8 | Data Integrity and Consistency Requirements | NFR-069 – NFR-079 | 11 |
| 4.9 | AI and Machine Learning Quality Requirements | NFR-080 – NFR-092 | 13 |
| 4.10 | Compatibility and Portability Requirements | NFR-093 – NFR-098 | 6 |
| 4.11 | Privacy and Regulatory Compliance Requirements | NFR-099 – NFR-103 | 5 |
| 4.12 | Monitoring and Observability Requirements | NFR-104 – NFR-108 | 5 |
| **Total** | **All Non-Functional Requirements** | **NFR-001 – NFR-108** | **108** |

---

## 4.3 Key Initial Acceptance Targets (Section 4.13)

| Quality Attribute | Initial Acceptance Target |
| :--- | :--- |
| Standard page loading | Within 3 seconds under normal conditions |
| Ordinary API response | At least 95% within 2 seconds |
| Barcode lookup | Within 1 second under normal conditions |
| Ordinary sales processing | Within 3 seconds under normal conditions |
| Concurrent users | At least 50 during initial performance testing |
| Monthly availability | Target of at least 99% in production |
| Tenant isolation | No unauthorized cross-tenant access in security tests |
| Critical transaction integrity | No incomplete committed sales or inconsistent related records |
| Duplicate sales prevention | Repeated submission must not create duplicate transactions |
| Password storage | Secure password hashing (e.g., Argon2id) |
| Secure communication | HTTPS/TLS in production |
| Backup and recovery | Successful backup restoration test |
| Browser compatibility | Successful testing on Chrome, Edge, Firefox, Safari |
| AI anomaly evaluation | Precision, recall, and F1-score reported where applicable |
| Forecast evaluation | MAE and RMSE reported and compared with a baseline |
| AI oversight | Human review for important operational findings |

---

## 4.4 Core Quality Priorities

1. Secure tenant and branch data isolation (backend enforcement + PostgreSQL RLS).
2. Accurate, atomic, and idempotent financial and inventory transactions (`Decimal` precision, no floating-point currency math).
3. Fast POS operations and indexed barcode lookups (< 1s lookup, < 3s sale completion).
4. Service failure isolation (AI service outages must never block core POS or inventory operations).
5. Modular NestJS backend design and Swagger/OpenAPI documentation.
6. Responsible, baseline-evaluated, human-reviewed AI capabilities with clear synthetic data labeling.
7. Data privacy, immutable auditability, and Rwandan regulatory review prior to production.
