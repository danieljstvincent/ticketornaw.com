import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

app = Celery('ticketornaw')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks(['apps.parking'])

app.conf.beat_schedule = {
    'sync-nyc-data-daily': {
        'task': 'apps.parking.tasks.sync_nyc_311_data',
        'schedule': 3600.0,  # Every hour
    },
}
