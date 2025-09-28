from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

class Station(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    streaming_url: str
    country: str
    region: str

class StationCreate(BaseModel):
    name: str
    streaming_url: str
    country: str
    region: str

class Favorite(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    station_id: str
    user_id: str = Field(default="default_user")
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class FavoriteCreate(BaseModel):
    station_id: str
    user_id: Optional[str] = "default_user"

# Regions and countries data
REGIONS_DATA = {
    "América del Norte": ["Estados Unidos", "Canadá", "México"],
    "América del Sur": ["Brasil", "Argentina", "Chile", "Colombia", "Perú", "Venezuela", "Uruguay", "Paraguay", "Ecuador", "Bolivia"],
    "Caribe": ["Cuba", "República Dominicana", "Haití", "Jamaica", "Puerto Rico", "Trinidad y Tobago", "Barbados"],
    "Europa": ["Francia", "España", "Alemania", "Italia", "Reino Unido", "Portugal", "Países Bajos", "Bélgica", "Grecia", "Suecia", "Noruega", "Suiza", "Rusia", "Polonia"],
    "África": ["Nigeria", "Sudáfrica", "Egipto", "Marruecos", "Ghana", "Senegal", "Kenia", "Etiopía", "Tanzania", "Costa de Marfil"],
    "Asia": ["China", "Japón", "Corea del Sur", "India", "Turquía", "Arabia Saudita", "Israel", "Emiratos Árabes Unidos", "Indonesia", "Tailandia", "Filipinas"],
    "Oceanía": ["Australia", "Nueva Zelanda", "Fiyi", "Papúa Nueva Guinea"]
}

# Sample stations data with streaming URLs
SAMPLE_STATIONS = {
    "Estados Unidos": [
        {"name": "Radio Freedom FM", "streaming_url": "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service"},
        {"name": "Sunshine Hits Radio", "streaming_url": "https://streams.kqed.org/kqedradio"},
        {"name": "Urban Vibes FM", "streaming_url": "https://playerservices.streamtheworld.com/api/livestream-redirect/KQEDFM.mp3"},
        {"name": "The Rock Station", "streaming_url": "https://ice1.somafm.com/defcon-256-mp3"},
        {"name": "Jazz & Soul Live", "streaming_url": "https://ice1.somafm.com/groovesalad-256-mp3"},
        {"name": "Country Roads Radio", "streaming_url": "https://ice1.somafm.com/folkfwd-128-mp3"},
        {"name": "News Today Network", "streaming_url": "https://npr-ice.streamguys1.com/live.mp3"},
        {"name": "Latino Beats FM", "streaming_url": "https://ice1.somafm.com/beatblender-128-mp3"},
        {"name": "Chillout Lounge Radio", "streaming_url": "https://ice1.somafm.com/deepspaceone-128-mp3"},
        {"name": "Gospel Spirit FM", "streaming_url": "https://ice1.somafm.com/spacestation-128-mp3"}
    ],
    "México": [
        {"name": "Radio Azteca FM", "streaming_url": "https://ice1.somafm.com/lush-128-mp3"},
        {"name": "Viva México Radio", "streaming_url": "https://ice1.somafm.com/secretagent-128-mp3"},
        {"name": "Corridos y Rancheras FM", "streaming_url": "https://ice1.somafm.com/folkfwd-128-mp3"},
        {"name": "Rock Mexicano Radio", "streaming_url": "https://ice1.somafm.com/defcon-256-mp3"},
        {"name": "Noticias MX 24/7", "streaming_url": "https://npr-ice.streamguys1.com/live.mp3"},
        {"name": "Sonidero Estéreo", "streaming_url": "https://ice1.somafm.com/beatblender-128-mp3"},
        {"name": "Música Romántica FM", "streaming_url": "https://ice1.somafm.com/lush-128-mp3"},
        {"name": "Electrónica Mexicana Radio", "streaming_url": "https://ice1.somafm.com/digitalis-128-mp3"},
        {"name": "Cultura y Folklore FM", "streaming_url": "https://ice1.somafm.com/folkfwd-128-mp3"},
        {"name": "Reggaetón MX Hits", "streaming_url": "https://ice1.somafm.com/beatblender-128-mp3"}
    ],
    "Brasil": [
        {"name": "Samba Vibes Radio", "streaming_url": "https://ice1.somafm.com/beatblender-128-mp3"},
        {"name": "Rio Hits FM", "streaming_url": "https://ice1.somafm.com/groovesalad-256-mp3"},
        {"name": "Sertanejo Brasil FM", "streaming_url": "https://ice1.somafm.com/folkfwd-128-mp3"},
        {"name": "Noticias do Dia Radio", "streaming_url": "https://npr-ice.streamguys1.com/live.mp3"},
        {"name": "Forró Tropical FM", "streaming_url": "https://ice1.somafm.com/beatblender-128-mp3"},
        {"name": "Bossa Nova Live", "streaming_url": "https://ice1.somafm.com/groovesalad-256-mp3"},
        {"name": "Gospel Brasil FM", "streaming_url": "https://ice1.somafm.com/spacestation-128-mp3"},
        {"name": "Funk Carioca Beats", "streaming_url": "https://ice1.somafm.com/beatblender-128-mp3"},
        {"name": "Rock Brasilero FM", "streaming_url": "https://ice1.somafm.com/defcon-256-mp3"},
        {"name": "Eletrônica do Rio", "streaming_url": "https://ice1.somafm.com/digitalis-128-mp3"}
    ]
}

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Most Wanted Radio API"}

@api_router.get("/regions")
async def get_regions():
    return {"regions": list(REGIONS_DATA.keys())}

@api_router.get("/regions/{region_name}/countries")
async def get_countries_by_region(region_name: str):
    if region_name not in REGIONS_DATA:
        raise HTTPException(status_code=404, detail="Region not found")
    return {"countries": REGIONS_DATA[region_name]}

@api_router.get("/stations/{country_name}")
async def get_stations_by_country(country_name: str):
    # First check if we have sample data for this country
    if country_name in SAMPLE_STATIONS:
        stations_data = SAMPLE_STATIONS[country_name]
        stations = []
        for station_data in stations_data:
            # Find region for this country
            region = None
            for reg, countries in REGIONS_DATA.items():
                if country_name in countries:
                    region = reg
                    break
            
            station = Station(
                name=station_data["name"],
                streaming_url=station_data["streaming_url"],
                country=country_name,
                region=region or "Unknown"
            )
            stations.append(station)
        return {"stations": stations}
    else:
        # For other countries, generate sample stations
        region = None
        for reg, countries in REGIONS_DATA.items():
            if country_name in countries:
                region = reg
                break
        
        if not region:
            raise HTTPException(status_code=404, detail="Country not found")
        
        # Generate 10 sample stations for this country
        sample_names = [
            f"Radio {country_name} FM",
            f"{country_name} Hits Radio",
            f"Música {country_name}",
            f"{country_name} Rock Station",
            f"Jazz {country_name}",
            f"{country_name} News 24/7",
            f"Folk {country_name}",
            f"Electronic {country_name}",
            f"Classical {country_name}",
            f"Pop {country_name} Radio"
        ]
        
        stations = []
        for name in sample_names:
            station = Station(
                name=name,
                streaming_url="https://ice1.somafm.com/groovesalad-256-mp3",  # Default stream
                country=country_name,
                region=region
            )
            stations.append(station)
        
        return {"stations": stations}

@api_router.get("/search/stations")
async def search_stations(q: str):
    if len(q) < 2:
        return {"stations": []}
    
    # Search in all sample stations
    results = []
    for country, stations_data in SAMPLE_STATIONS.items():
        region = None
        for reg, countries in REGIONS_DATA.items():
            if country in countries:
                region = reg
                break
        
        for station_data in stations_data:
            if q.lower() in station_data["name"].lower() or q.lower() in country.lower():
                station = Station(
                    name=station_data["name"],
                    streaming_url=station_data["streaming_url"],
                    country=country,
                    region=region or "Unknown"
                )
                results.append(station)
    
    return {"stations": results}

@api_router.post("/favorites", response_model=Favorite)
async def add_favorite(favorite: FavoriteCreate):
    favorite_dict = favorite.dict()
    favorite_obj = Favorite(**favorite_dict)
    await db.favorites.insert_one(favorite_obj.dict())
    return favorite_obj

@api_router.get("/favorites", response_model=List[Favorite])
async def get_favorites(user_id: str = "default_user"):
    favorites = await db.favorites.find({"user_id": user_id}).to_list(1000)
    return [Favorite(**fav) for fav in favorites]

@api_router.delete("/favorites/{station_id}")
async def remove_favorite(station_id: str, user_id: str = "default_user"):
    result = await db.favorites.delete_one({"station_id": station_id, "user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    return {"message": "Favorite removed"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()