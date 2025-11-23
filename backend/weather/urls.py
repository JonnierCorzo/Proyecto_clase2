from django.urls import path
from .views import current_weather, geo_suggest 

urlpatterns = [
    path("weather/", current_weather),
     path("geo/", geo_suggest),
]