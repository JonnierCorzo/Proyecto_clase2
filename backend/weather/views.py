from django.shortcuts import render

# Create your views here.
import os
import requests
from dotenv import load_dotenv
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

load_dotenv()

API_KEY = os.getenv("OPENWEATHER_API_KEY")
print("API_KEY QUE LEE DJANGO:", API_KEY)
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"

@api_view(["GET"])
def current_weather(request):
    """
    Endpoint:
    /api/weather/?q=Bucaramanga
    """
    city = request.GET.get("q")
    if not city:
        return Response(
            {"error": "Debes enviar el parámetro q (ciudad)."},
            status=status.HTTP_400_BAD_REQUEST
        )

    params = {
        "q": city,
        "appid": API_KEY,
        "units": "metric",
        "lang": "es",
    }

    try:
        r = requests.get(BASE_URL, params=params, timeout=8)
        data = r.json()

        if r.status_code != 200:
            return Response(
                {"error": data.get("message", "Error consultando OpenWeather")},
                status=r.status_code
            )

        # Puedes filtrar/organizar respuesta para el frontend
        parsed = {
            "city": data["name"],
            "country": data["sys"]["country"],
            "temp": data["main"]["temp"],
            "feels_like": data["main"]["feels_like"],
            "humidity": data["main"]["humidity"],
            "description": data["weather"][0]["description"],
            "icon": data["weather"][0]["icon"],
            "wind_speed": data["wind"]["speed"],
        }

        return Response(parsed)

    except requests.RequestException:
        return Response(
            {"error": "No se pudo conectar con OpenWeather"},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )
@api_view(["GET"])
def geo_suggest(request):
    """
    Endpoint:
    /api/geo/?q=Bog
    Devuelve lista de ciudades tipo autocompletado
    """
    query = request.GET.get("q")
    if not query:
        return Response([], status=status.HTTP_200_OK)

    url = "https://api.openweathermap.org/geo/1.0/direct"
    params = {
        "q": query,
        "limit": 5,
        "appid": API_KEY,
    }

    try:
        r = requests.get(url, params=params, timeout=8)
        data = r.json()

        if r.status_code != 200:
            return Response([], status=r.status_code)

        # limpiamos respuesta para el frontend
        parsed = [
            {
                "name": city.get("name"),
                "state": city.get("state"),
                "country": city.get("country"),
                "lat": city.get("lat"),
                "lon": city.get("lon"),
            }
            for city in data
        ]

        return Response(parsed)

    except requests.RequestException:
        return Response([], status=status.HTTP_503_SERVICE_UNAVAILABLE)
