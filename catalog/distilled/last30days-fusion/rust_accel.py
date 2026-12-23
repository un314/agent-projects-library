# SPDX-License-Identifier: MIT
# Minimal compatibility stub distilled from mvanhorn/last30days-skill lib/rust_accel.py
# so signals.py runs purely in Python without optional Rust acceleration binary.
"""No-op Rust acceleration shim; forces pure-Python path in signals.annotate_stream."""


def engine_mode() -> str:
    return "python"


def annotate_stream(*_args, **_kwargs):
    return None
