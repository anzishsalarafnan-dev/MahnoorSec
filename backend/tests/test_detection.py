from app.detection import Activity, detect


def test_normal_activity():
    assert not detect(Activity(failed_logins=1, requests_per_minute=60, megabytes_out=20))["anomaly"]


def test_attack_activity():
    assert detect(Activity(failed_logins=40, requests_per_minute=600, megabytes_out=900))["anomaly"]
