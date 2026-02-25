import { useState } from 'react'

import './App.css'
import SearchBar from './components/SearchBar'
import MapView from "./components/MapView";
import LoadingScreen from './components/LoadingScreen';

// Pin Form Component
function PinForm({ onSubmit, onCancel, initialData = {} }) {
  const [formData, setFormData] = useState({
    title: initialData.title || '',
    category: initialData.category || 'Study',
    date: initialData.date || new Date().toISOString().split('T')[0],
    time: initialData.time || '12:00',
    description: initialData.description || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.title.trim() && formData.date && formData.time) {
      onSubmit(formData);
    } else {
      alert('Please fill in all required fields');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Event Title *</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Enter event title"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select
          value={formData.category}
          onChange={(e) => setFormData({...formData, category: e.target.value})}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="Study">Study</option>
          <option value="Sale">Sale</option>
          <option value="Club">Club</option>
          <option value="Meetup">Meetup</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({...formData, date: e.target.value})}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Time *</label>
          <input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({...formData, time: e.target.value})}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          rows="3"
          placeholder="Enter event description (optional)"
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors"
        >
          Save Event
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}


function App() {
  const [isLoading, setIsLoading] = useState(true);
  
  // Load events from localStorage or use default
  const loadEventsFromStorage = () => {
    try {
      const savedEvents = localStorage.getItem('communityEvents');
      if (savedEvents) {
        return JSON.parse(savedEvents);
      }
    } catch (error) {
      console.error('Error loading events from localStorage:', error);
    }
    // Return default events if no saved data
    return [
      { id: 1, title: "Study Group", category: "Study", location: { lat: 16.4971, lng: 80.486 }, date: "2025-09-27", time: "14:00" },
      { id: 2, title: "Yard Sale", category: "Sale", location: { lat: 17.386, lng: 78.488 }, date: "2025-09-27", time: "10:00" },
    ];
  };

  const [events, setEvents] = useState(loadEventsFromStorage);

  // Save events to localStorage
  const saveEventsToStorage = (newEvents) => {
    try {
      localStorage.setItem('communityEvents', JSON.stringify(newEvents));
    } catch (error) {
      console.error('Error saving events to localStorage:', error);
    }
  };

  // Update events and save to localStorage
  const updateEvents = (newEvents) => {
    setEvents(newEvents);
    saveEventsToStorage(newEvents);
  };

  // Clear all events (useful for testing)
  const clearAllEvents = () => {
    const defaultEvents = [
      { id: 1, title: "Study Group", category: "Study", location: { lat: 16.4971, lng: 80.486 }, date: "2025-09-27", time: "14:00" },
      { id: 2, title: "Yard Sale", category: "Sale", location: { lat: 17.386, lng: 78.488 }, date: "2025-09-27", time: "10:00" },
    ];
    updateEvents(defaultEvents);
  };

  // Get events count for display
  const getEventsCount = () => {
    return events.filter(event => !event.isTemporary).length;
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [mapCenter, setMapCenter] = useState([17.385, 78.486]); // Default to Hyderabad
  const [mapZoom, setMapZoom] = useState(14);
  const [isSearching, setIsSearching] = useState(false);
  const [searchLocation, setSearchLocation] = useState(null);
  const [isAddingPin, setIsAddingPin] = useState(false);
  const [showPinForm, setShowPinForm] = useState(false);
  const [newPinLocation, setNewPinLocation] = useState(null);
  const [tempPinId, setTempPinId] = useState(null);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      alert('Please enter a location to search');
      return;
    }

    setIsSearching(true);
    console.log('Searching for:', searchTerm);

    try {
      // Use OpenStreetMap Nominatim API for geocoding with proper headers
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}&limit=1&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'CommunityEventsApp/1.0'
          }
        }
      );
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API Response:', data);
      
      if (data && data.length > 0) {
        const { lat, lon, display_name } = data[0];
        const newLocation = [parseFloat(lat), parseFloat(lon)];
        console.log('Found location:', display_name, 'at', lat, lon);
        setMapCenter(newLocation);
        setMapZoom(15); // Zoom in when searching for a specific location
        setSearchLocation(newLocation); // Set the search location marker
        alert(`Found: ${display_name}`);
      } else {
        alert('Location not found. Please try a different search term.');
      }
    } catch (error) {
      console.error('Error searching location:', error);
      alert(`Error searching location: ${error.message}. Please try again.`);
    } finally {
      setIsSearching(false);
    }
  };

  const togglePinMode = () => {
    console.log('togglePinMode called, current isAddingPin:', isAddingPin);
    setIsAddingPin(!isAddingPin);
    if (isAddingPin) {
      // If exiting pin mode, clean up any temporary state
      setShowPinForm(false);
      setNewPinLocation(null);
      setTempPinId(null);
    }
  };

  const handleMapClick = (lat, lng) => {
    console.log('handleMapClick called with:', lat, lng, 'isAddingPin:', isAddingPin);
    if (isAddingPin) {
      console.log('Adding pin at:', lat, lng);
      // Create a temporary pin that will be visible on the map
      const tempId = `temp_${Date.now()}`;
      const tempEvent = {
        id: tempId,
        title: "New Event (Click to edit)",
        category: "Study",
        location: { lat, lng },
        date: new Date().toISOString().split('T')[0],
        time: "12:00",
        description: "Click to edit this event",
        isTemporary: true
      };
      
      console.log('Adding temp event:', tempEvent);
      updateEvents([...events, tempEvent]);
      setNewPinLocation([lat, lng]);
      setTempPinId(tempId);
      setShowPinForm(true);
      setIsAddingPin(false); // Exit pin mode after placing pin
    }
  };

  const updateTempPin = (eventData) => {
    // Update the temporary pin with form data
    const updatedEvents = events.map(event => 
      event.id === tempPinId 
        ? {
            ...event,
            title: eventData.title,
            category: eventData.category,
            date: eventData.date,
            time: eventData.time,
            description: eventData.description || "",
            isTemporary: false
          }
        : event
    );
    
    updateEvents(updatedEvents);
    setShowPinForm(false);
    setNewPinLocation(null);
    setTempPinId(null);
  };

  const cancelPinForm = () => {
    // Remove the temporary pin and close form
    const filteredEvents = events.filter(event => event.id !== tempPinId);
    updateEvents(filteredEvents);
    setShowPinForm(false);
    setNewPinLocation(null);
    setTempPinId(null);
  };

  if (isLoading) {
    return <LoadingScreen onLoadingComplete={handleLoadingComplete} />;
  }

  return (
    <div className="fade-in-up">
      <SearchBar 
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm} 
        onSearch={handleSearch}
        isSearching={isSearching}
      />
      
      {/* Pin Toggle Button */}
      <button
        onClick={togglePinMode}
        className={`fixed top-20 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all duration-200 ${
          isAddingPin 
            ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
            : 'bg-blue-500 hover:bg-blue-600 text-white'
        }`}
        style={{ zIndex: 1000 }}
      >
        {isAddingPin ? '📍 Click on the location' : '📍 Add event'}
      </button>

      {/* Pin Mode Indicator */}
      {isAddingPin && (
        <div className="fixed top-32 right-4 z-50 bg-yellow-100 border border-yellow-400 text-yellow-800 px-3 py-2 rounded-lg shadow-lg">
          <div className="flex items-center">
            <span className="text-lg mr-2">📍</span>
            <span className="text-sm font-medium" style={{fontFamily:"unset"}}>locate the event</span>
          </div>
        </div>
      )}

      {/* Events Counter */}
      <div className="fixed top-32 left-4 z-50 bg-green-100 border border-green-400 text-green-800 px-3 py-2 rounded-lg shadow-lg">
        <div className="flex items-center">
          <span className="text-lg mr-2">📌</span>
          <span className="text-sm font-medium">
            {getEventsCount()} event{getEventsCount() !== 1 ? 's' : ''} saved
          </span>
        </div>
      </div>

      {/* Clear Events Button (for testing) */}
      <button
        onClick={clearAllEvents}
        className="fixed bottom-4 right-4 z-50 bg-red-500 text-white px-3 py-2 rounded-lg shadow-lg hover:bg-red-600 transition-colors text-sm"
        title="Clear all events (for testing)"
      >
        🗑️ Clear All
      </button>

      {/* Pin Form Modal */}
      {showPinForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Add Event Details</h3>
            <p className="text-sm text-gray-600 mb-4">📍 Pin placed on map - Fill in the event details below</p>
            <PinForm 
              onSubmit={updateTempPin}
              onCancel={cancelPinForm}
              initialData={{
                title: "New Event (Click to edit)",
                category: "Study",
                date: new Date().toISOString().split('T')[0],
                time: "12:00",
                description: "Click to edit this event"
              }}
            />
          </div>
        </div>
      )}


      <div className="pt-24 p-4">
        <MapView 
          events={events} 
          center={mapCenter} 
          zoom={mapZoom} 
          searchLocation={searchLocation}
          isAddingPin={isAddingPin}
          onMapClick={handleMapClick}
        />
      </div>
    </div>
  )
}

export default App
