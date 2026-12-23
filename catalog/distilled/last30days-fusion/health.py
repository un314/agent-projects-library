# SPDX-License-Identifier: MIT
# Minimal compatibility stub distilled from mvanhorn/last30days-skill lib/health.py
# so schema.py can be imported standalone without subprocess/probe dependencies.
"""Source outcome status constants required by schema.py."""

OK = "ok"
TIMEOUT = "timeout"
ERROR = "error"

NO_RESULTS = "no-results"
PARTIAL = "partial"
RATE_LIMITED = "rate-limited"
AUTH_FAILED = "auth-failed"
PAYMENT_REQUIRED = "payment-required"
UNREACHABLE = "unreachable"
SCHEMA_DRIFT = "schema-drift"
SKIPPED_UNCONFIGURED = "skipped-unconfigured"

FAILURE_SPECIFICITY = {
    AUTH_FAILED: 0,
    PAYMENT_REQUIRED: 1,
    RATE_LIMITED: 2,
    SCHEMA_DRIFT: 3,
    TIMEOUT: 4,
    UNREACHABLE: 5,
    ERROR: 6,
}
