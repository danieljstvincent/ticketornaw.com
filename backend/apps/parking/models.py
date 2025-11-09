from django.contrib.gis.db import models
from django.contrib.postgres.fields import ArrayField

class ParkingLocation(models.Model):
    address = models.CharField(max_length=255)
    borough = models.CharField(max_length=50)
    coordinates = models.PointField(geography=True)
    regulation_text = models.TextField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['borough']),
            models.Index(fields=['is_active']),
        ]

    def __str__(self):
        return f"{self.address} ({self.borough})"

class DataSyncLog(models.Model):
    sync_type = models.CharField(max_length=50)
    records_processed = models.IntegerField()
    success = models.BooleanField(default=True)
    error_message = models.TextField(blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

class ASPSuspension(models.Model):
    reason = models.CharField(max_length=255)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    affected_areas = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
