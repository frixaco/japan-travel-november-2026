"""Helpers for writing day files (days/*.py)."""


def S(place, time, note="", stay=""):
    """A stop: place id, arrival time "HH:MM", what to do there, how long ("~1h30", "3 nights")."""
    return {"stop": place, "time": time, "note": note, "stay": stay}


def L(mode, a, b, line=None, note="", minutes=None, via=None):
    """A leg from a to b (place or station ids).

    mode: walk | train | bus | car | taxi | flight.  Trains need `line` (a key of LINES in places.py).
    minutes overrides the routed duration; via is a list of (lat, lon) the route must pass.
    """
    return {"mode": mode, "a": a, "b": b, "line": line, "note": note, "minutes": minutes, "via": via or []}
