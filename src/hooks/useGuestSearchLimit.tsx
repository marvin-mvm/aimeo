import { useState, useEffect } from 'react';

const GUEST_SEARCH_LIMIT = 5;
const STORAGE_KEY = 'guestSearchData';

interface GuestSearchData {
  count: number;
  date: string;
}

export const useGuestSearchLimit = () => {
  const [searchCount, setSearchCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Get today's date as a string
  const getTodayString = () => {
    return new Date().toDateString();
  };

  // Function to read and update search count from localStorage
  const updateSearchCountFromStorage = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const today = getTodayString();

    if (stored) {
      try {
        const data: GuestSearchData = JSON.parse(stored);
        
        // If the stored date is different from today, reset the count
        if (data.date !== today) {
          const newData: GuestSearchData = { count: 0, date: today };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
          setSearchCount(0);
        } else {
          setSearchCount(data.count);
        }
      } catch (error) {
        // If parsing fails, reset the data
        const newData: GuestSearchData = { count: 0, date: today };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
        setSearchCount(0);
      }
    } else {
      // If no data exists, create new entry
      const newData: GuestSearchData = { count: 0, date: today };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      setSearchCount(0);
    }
  };

  // Initialize search count from localStorage and listen for changes
  useEffect(() => {
    updateSearchCountFromStorage();
    setLoading(false);

    // Listen for storage changes (when other tabs update localStorage)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        updateSearchCountFromStorage();
      }
    };

    // Listen for custom events (when same tab updates localStorage)
    const handleCustomStorageChange = () => {
      updateSearchCountFromStorage();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('guestSearchUpdated', handleCustomStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('guestSearchUpdated', handleCustomStorageChange);
    };
  }, []);

  // Check if user has reached the limit
  const hasReachedLimit = () => {
    return searchCount >= GUEST_SEARCH_LIMIT;
  };

  // Get remaining searches
  const getRemainingSearches = () => {
    return Math.max(0, GUEST_SEARCH_LIMIT - searchCount);
  };

  // Increment search count
  const incrementSearchCount = () => {
    if (hasReachedLimit()) {
      return false; // Can't increment if already at limit
    }

    const newCount = searchCount + 1;
    const today = getTodayString();
    const newData: GuestSearchData = { count: newCount, date: today };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    setSearchCount(newCount);
    
    // Dispatch custom event to notify other hook instances
    window.dispatchEvent(new CustomEvent('guestSearchUpdated'));
    
    return true;
  };

  // Reset search count (for testing or manual reset)
  const resetSearchCount = () => {
    const today = getTodayString();
    const newData: GuestSearchData = { count: 0, date: today };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    setSearchCount(0);
    
    // Dispatch custom event to notify other hook instances
    window.dispatchEvent(new CustomEvent('guestSearchUpdated'));
  };

  return {
    searchCount,
    loading,
    hasReachedLimit,
    getRemainingSearches,
    incrementSearchCount,
    resetSearchCount,
    maxSearches: GUEST_SEARCH_LIMIT
  };
};