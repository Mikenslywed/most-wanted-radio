#!/usr/bin/env python3
"""
Most Wanted Radio API Backend Testing Suite
Tests all API endpoints and functionality
"""

import requests
import json
import sys
from datetime import datetime

# Backend URL from frontend environment
BACKEND_URL = "https://sonic-world.preview.emergentagent.com/api"

class RadioAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_results = []
        
    def log_test(self, test_name, success, details="", response_data=None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {details}")
        if response_data and not success:
            print(f"   Response: {response_data}")
    
    def test_root_endpoint(self):
        """Test GET /api/ - root endpoint"""
        try:
            response = self.session.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "Most Wanted Radio API" in data["message"]:
                    self.log_test("Root Endpoint", True, f"Status: {response.status_code}, Message: {data['message']}")
                else:
                    self.log_test("Root Endpoint", False, f"Unexpected response format", data)
            else:
                self.log_test("Root Endpoint", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Root Endpoint", False, f"Exception: {str(e)}")
    
    def test_get_regions(self):
        """Test GET /api/regions - get all regions"""
        try:
            response = self.session.get(f"{self.base_url}/regions")
            if response.status_code == 200:
                data = response.json()
                if "regions" in data and isinstance(data["regions"], list) and len(data["regions"]) > 0:
                    regions = data["regions"]
                    expected_regions = ["América del Norte", "América del Sur", "Caribe", "Europa", "África", "Asia", "Oceanía"]
                    if "América del Norte" in regions:
                        self.log_test("Get Regions", True, f"Found {len(regions)} regions including 'América del Norte'")
                    else:
                        self.log_test("Get Regions", False, f"Missing expected region 'América del Norte'", data)
                else:
                    self.log_test("Get Regions", False, f"Invalid response format", data)
            else:
                self.log_test("Get Regions", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get Regions", False, f"Exception: {str(e)}")
    
    def test_get_countries_by_region(self):
        """Test GET /api/regions/{region_name}/countries - get countries by region"""
        region_name = "América del Norte"
        try:
            response = self.session.get(f"{self.base_url}/regions/{region_name}/countries")
            if response.status_code == 200:
                data = response.json()
                if "countries" in data and isinstance(data["countries"], list):
                    countries = data["countries"]
                    expected_countries = ["Estados Unidos", "Canadá", "México"]
                    if all(country in countries for country in expected_countries):
                        self.log_test("Get Countries by Region", True, f"Found {len(countries)} countries: {countries}")
                    else:
                        self.log_test("Get Countries by Region", False, f"Missing expected countries", data)
                else:
                    self.log_test("Get Countries by Region", False, f"Invalid response format", data)
            else:
                self.log_test("Get Countries by Region", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get Countries by Region", False, f"Exception: {str(e)}")
    
    def test_get_countries_invalid_region(self):
        """Test GET /api/regions/{region_name}/countries with invalid region"""
        region_name = "Invalid Region"
        try:
            response = self.session.get(f"{self.base_url}/regions/{region_name}/countries")
            if response.status_code == 404:
                self.log_test("Get Countries Invalid Region", True, f"Correctly returned 404 for invalid region")
            else:
                self.log_test("Get Countries Invalid Region", False, f"Expected 404, got {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get Countries Invalid Region", False, f"Exception: {str(e)}")
    
    def test_get_stations_usa(self):
        """Test GET /api/stations/{country_name} - get stations for Estados Unidos"""
        country_name = "Estados Unidos"
        try:
            response = self.session.get(f"{self.base_url}/stations/{country_name}")
            if response.status_code == 200:
                data = response.json()
                if "stations" in data and isinstance(data["stations"], list) and len(data["stations"]) > 0:
                    stations = data["stations"]
                    # Check first station structure
                    first_station = stations[0]
                    required_fields = ["id", "name", "streaming_url", "country", "region"]
                    if all(field in first_station for field in required_fields):
                        self.log_test("Get Stations USA", True, f"Found {len(stations)} stations with correct structure")
                    else:
                        self.log_test("Get Stations USA", False, f"Station missing required fields", first_station)
                else:
                    self.log_test("Get Stations USA", False, f"No stations found or invalid format", data)
            else:
                self.log_test("Get Stations USA", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get Stations USA", False, f"Exception: {str(e)}")
    
    def test_get_stations_mexico(self):
        """Test GET /api/stations/{country_name} - get stations for México"""
        country_name = "México"
        try:
            response = self.session.get(f"{self.base_url}/stations/{country_name}")
            if response.status_code == 200:
                data = response.json()
                if "stations" in data and isinstance(data["stations"], list) and len(data["stations"]) > 0:
                    stations = data["stations"]
                    # Verify stations are for Mexico
                    mexico_stations = [s for s in stations if s.get("country") == "México"]
                    if len(mexico_stations) == len(stations):
                        self.log_test("Get Stations Mexico", True, f"Found {len(stations)} Mexican stations")
                    else:
                        self.log_test("Get Stations Mexico", False, f"Some stations not marked as Mexican", data)
                else:
                    self.log_test("Get Stations Mexico", False, f"No stations found or invalid format", data)
            else:
                self.log_test("Get Stations Mexico", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get Stations Mexico", False, f"Exception: {str(e)}")
    
    def test_get_stations_invalid_country(self):
        """Test GET /api/stations/{country_name} with invalid country"""
        country_name = "Invalid Country"
        try:
            response = self.session.get(f"{self.base_url}/stations/{country_name}")
            if response.status_code == 404:
                self.log_test("Get Stations Invalid Country", True, f"Correctly returned 404 for invalid country")
            else:
                self.log_test("Get Stations Invalid Country", False, f"Expected 404, got {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get Stations Invalid Country", False, f"Exception: {str(e)}")
    
    def test_search_stations_radio(self):
        """Test GET /api/search/stations?q=Radio"""
        query = "Radio"
        try:
            response = self.session.get(f"{self.base_url}/search/stations", params={"q": query})
            if response.status_code == 200:
                data = response.json()
                if "stations" in data and isinstance(data["stations"], list):
                    stations = data["stations"]
                    if len(stations) > 0:
                        # Check if results contain the search term
                        relevant_results = [s for s in stations if query.lower() in s.get("name", "").lower()]
                        if len(relevant_results) > 0:
                            self.log_test("Search Stations Radio", True, f"Found {len(stations)} stations, {len(relevant_results)} relevant")
                        else:
                            self.log_test("Search Stations Radio", False, f"No relevant results for '{query}'", data)
                    else:
                        self.log_test("Search Stations Radio", True, f"Search returned empty results (valid)")
                else:
                    self.log_test("Search Stations Radio", False, f"Invalid response format", data)
            else:
                self.log_test("Search Stations Radio", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Search Stations Radio", False, f"Exception: {str(e)}")
    
    def test_search_stations_mexico(self):
        """Test GET /api/search/stations?q=Mexico"""
        query = "Mexico"
        try:
            response = self.session.get(f"{self.base_url}/search/stations", params={"q": query})
            if response.status_code == 200:
                data = response.json()
                if "stations" in data and isinstance(data["stations"], list):
                    stations = data["stations"]
                    if len(stations) > 0:
                        # Check if results are from Mexico or contain Mexico in name
                        mexico_results = [s for s in stations if "mexico" in s.get("country", "").lower() or "mexico" in s.get("name", "").lower()]
                        if len(mexico_results) > 0:
                            self.log_test("Search Stations Mexico", True, f"Found {len(stations)} stations, {len(mexico_results)} Mexico-related")
                        else:
                            self.log_test("Search Stations Mexico", False, f"No Mexico-related results", data)
                    else:
                        self.log_test("Search Stations Mexico", True, f"Search returned empty results (valid)")
                else:
                    self.log_test("Search Stations Mexico", False, f"Invalid response format", data)
            else:
                self.log_test("Search Stations Mexico", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Search Stations Mexico", False, f"Exception: {str(e)}")
    
    def test_search_stations_short_query(self):
        """Test GET /api/search/stations with short query (should return empty)"""
        query = "a"
        try:
            response = self.session.get(f"{self.base_url}/search/stations", params={"q": query})
            if response.status_code == 200:
                data = response.json()
                if "stations" in data and isinstance(data["stations"], list) and len(data["stations"]) == 0:
                    self.log_test("Search Stations Short Query", True, f"Correctly returned empty results for short query")
                else:
                    self.log_test("Search Stations Short Query", False, f"Should return empty for short query", data)
            else:
                self.log_test("Search Stations Short Query", False, f"Status: {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Search Stations Short Query", False, f"Exception: {str(e)}")
    
    def test_favorites_workflow(self):
        """Test complete favorites workflow: add, get, remove"""
        # First get a station to use for testing
        try:
            stations_response = self.session.get(f"{self.base_url}/stations/Estados Unidos")
            if stations_response.status_code != 200:
                self.log_test("Favorites Workflow", False, "Could not get stations for testing favorites")
                return
            
            stations_data = stations_response.json()
            if not stations_data.get("stations"):
                self.log_test("Favorites Workflow", False, "No stations available for testing favorites")
                return
            
            test_station_id = stations_data["stations"][0]["id"]
            
            # Test adding favorite
            favorite_data = {"station_id": test_station_id, "user_id": "test_user"}
            add_response = self.session.post(f"{self.base_url}/favorites", json=favorite_data)
            
            if add_response.status_code != 200:
                self.log_test("Add Favorite", False, f"Status: {add_response.status_code}", add_response.text)
                return
            
            add_result = add_response.json()
            if "id" in add_result and add_result.get("station_id") == test_station_id:
                self.log_test("Add Favorite", True, f"Successfully added favorite")
            else:
                self.log_test("Add Favorite", False, f"Invalid response format", add_result)
                return
            
            # Test getting favorites
            get_response = self.session.get(f"{self.base_url}/favorites", params={"user_id": "test_user"})
            
            if get_response.status_code != 200:
                self.log_test("Get Favorites", False, f"Status: {get_response.status_code}", get_response.text)
                return
            
            favorites = get_response.json()
            if isinstance(favorites, list) and len(favorites) > 0:
                found_favorite = any(fav.get("station_id") == test_station_id for fav in favorites)
                if found_favorite:
                    self.log_test("Get Favorites", True, f"Found {len(favorites)} favorites including test favorite")
                else:
                    self.log_test("Get Favorites", False, f"Test favorite not found in results", favorites)
                    return
            else:
                self.log_test("Get Favorites", False, f"No favorites returned", favorites)
                return
            
            # Test removing favorite
            remove_response = self.session.delete(f"{self.base_url}/favorites/{test_station_id}", params={"user_id": "test_user"})
            
            if remove_response.status_code == 200:
                remove_result = remove_response.json()
                if "message" in remove_result:
                    self.log_test("Remove Favorite", True, f"Successfully removed favorite")
                else:
                    self.log_test("Remove Favorite", False, f"Invalid response format", remove_result)
            else:
                self.log_test("Remove Favorite", False, f"Status: {remove_response.status_code}", remove_response.text)
            
            # Verify favorite was removed
            verify_response = self.session.get(f"{self.base_url}/favorites", params={"user_id": "test_user"})
            if verify_response.status_code == 200:
                remaining_favorites = verify_response.json()
                still_exists = any(fav.get("station_id") == test_station_id for fav in remaining_favorites)
                if not still_exists:
                    self.log_test("Verify Favorite Removal", True, f"Favorite successfully removed")
                else:
                    self.log_test("Verify Favorite Removal", False, f"Favorite still exists after removal")
            
        except Exception as e:
            self.log_test("Favorites Workflow", False, f"Exception: {str(e)}")
    
    def test_remove_nonexistent_favorite(self):
        """Test removing a favorite that doesn't exist"""
        fake_station_id = "nonexistent-station-id"
        try:
            response = self.session.delete(f"{self.base_url}/favorites/{fake_station_id}", params={"user_id": "test_user"})
            if response.status_code == 404:
                self.log_test("Remove Nonexistent Favorite", True, f"Correctly returned 404 for nonexistent favorite")
            else:
                self.log_test("Remove Nonexistent Favorite", False, f"Expected 404, got {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Remove Nonexistent Favorite", False, f"Exception: {str(e)}")
    
    def run_all_tests(self):
        """Run all API tests"""
        print(f"🚀 Starting Most Wanted Radio API Tests")
        print(f"Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Basic endpoint tests
        self.test_root_endpoint()
        self.test_get_regions()
        self.test_get_countries_by_region()
        self.test_get_countries_invalid_region()
        
        # Station tests
        self.test_get_stations_usa()
        self.test_get_stations_mexico()
        self.test_get_stations_invalid_country()
        
        # Search tests
        self.test_search_stations_radio()
        self.test_search_stations_mexico()
        self.test_search_stations_short_query()
        
        # Favorites tests
        self.test_favorites_workflow()
        self.test_remove_nonexistent_favorite()
        
        # Summary
        print("=" * 60)
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        print(f"📊 Test Results: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed!")
        else:
            print("❌ Some tests failed. Check details above.")
            failed_tests = [result for result in self.test_results if not result["success"]]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return passed == total

if __name__ == "__main__":
    tester = RadioAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)