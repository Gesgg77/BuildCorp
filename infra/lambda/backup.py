"""EventBridge scheduled RDS snapshot request, with SNS notification."""
import os
import boto3
from datetime import datetime, timezone

rds = boto3.client("rds")
sns = boto3.client("sns")

def lambda_handler(event, context):
    db = os.environ["DB_INSTANCE_IDENTIFIER"]
    topic = os.environ["SNS_TOPIC_ARN"]
    # Deterministic per scheduled invocation; retries should not create another snapshot.
    stamp = event.get("time") or datetime.now(timezone.utc).isoformat()
    stamp = datetime.fromisoformat(stamp.replace("Z", "+00:00")).strftime("%Y%m%d-%H%M%S")
    snapshot = "buildcorp-" + stamp
    try:
        try:
            rds.create_db_snapshot(DBInstanceIdentifier=db, DBSnapshotIdentifier=snapshot)
        except rds.exceptions.DBSnapshotAlreadyExistsFault:
            pass
    except Exception as exc:
        sns.publish(TopicArn=topic, Subject="BuildCorp: error de respaldo", Message=type(exc).__name__ + ": solicitud de snapshot fallida")
        raise
    sns.publish(TopicArn=topic, Subject="BuildCorp: respaldo solicitado", Message=f"Snapshot {snapshot} solicitado. Verificar estado available en RDS.")
    return {"snapshot": snapshot, "status": "requested"}
