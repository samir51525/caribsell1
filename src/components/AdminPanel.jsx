import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy, where } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useCurrency } from '../contexts/CurrencyContext';
import { format } from 'date-fns';
import {
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  Calendar,
  Users,
  TrendingUp,
  AlertTriangle,
  Edit,
  Trash2,
  RefreshCw,
  CreditCard
} from 'lucide-react';

const AdminPanel = () => {
  const [ads, setAds] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('ads');
  const [selectedAd, setSelectedAd] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [locationFilter, setLocationFilter] = useState('');
  const { convertPrice } = useCurrency();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔍 Starting admin data fetch...');
      console.log('👤 Current user:', auth.currentUser);
      console.log('📧 User email:', auth.currentUser?.email);
      
      // Check if user is authenticated
      if (!auth.currentUser) {
        throw new Error('User not authenticated');
      }

      // Check if user is admin
      if (auth.currentUser.email !== 'admin24@caribsell1.com') {
        throw new Error('User is not admin');
      }

      console.log('✅ Authentication checks passed');

      // Fetch ads with detailed error handling
      console.log('📊 Fetching ads collection...');
      let adsData = [];
      try {
        // First try to fetch all ads
        const adsQuery = query(collection(db, 'ads'), orderBy('createdAt', 'desc'));
        const adsSnapshot = await getDocs(adsQuery);
        adsData = adsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          expiresAt: doc.data().expiresAt?.toDate()
        }));
        console.log('✅ Ads fetched successfully:', adsData.length, 'ads found');
      } catch (adsError) {
        console.error('❌ Error fetching ads:', adsError);
        
        // Try alternative approach - fetch without ordering
        try {
          console.log('🔄 Trying alternative ads fetch without ordering...');
          const simpleAdsQuery = query(collection(db, 'ads'));
          const simpleAdsSnapshot = await getDocs(simpleAdsQuery);
          adsData = simpleAdsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
            expiresAt: doc.data().expiresAt?.toDate()
          }));
          console.log('✅ Alternative ads fetch successful:', adsData.length, 'ads found');
        } catch (alternativeError) {
          console.error('❌ Alternative ads fetch also failed:', alternativeError);
          throw new Error(`Ads fetch failed: ${adsError.message}`);
        }
      }

      // Fetch users with detailed error handling
      console.log('👥 Fetching users collection...');
      let usersData = [];
      try {
        // First try to fetch all users
        const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const usersSnapshot = await getDocs(usersQuery);
        usersData = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate()
        }));
        console.log('✅ Users fetched successfully:', usersData.length, 'users found');
      } catch (usersError) {
        console.error('❌ Error fetching users:', usersError);
        
        // Try alternative approach - fetch without ordering
        try {
          console.log('🔄 Trying alternative users fetch without ordering...');
          const simpleUsersQuery = query(collection(db, 'users'));
          const simpleUsersSnapshot = await getDocs(simpleUsersQuery);
          usersData = simpleUsersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate()
          }));
          console.log('✅ Alternative users fetch successful:', usersData.length, 'users found');
        } catch (alternativeError) {
          console.error('❌ Alternative users fetch also failed:', alternativeError);
          throw new Error(`Users fetch failed: ${usersError.message}`);
        }
      }

      setAds(adsData);
      setUsers(usersData);
      console.log('🎉 All data fetched successfully!');
      
    } catch (error) {
      console.error('💥 Admin data fetch error:', error);
      setError(error.message);
      
      // Provide specific error messages based on error type
      if (error.message.includes('permission-denied')) {
        alert('❌ Permission denied. Please check your Firestore security rules. They should allow read access for authenticated users.');
      } else if (error.message.includes('unauthenticated')) {
        alert('❌ Not authenticated. Please sign in as admin.');
      } else if (error.message.includes('not-found')) {
        alert('❌ Collection not found. Please check if the "ads" and "users" collections exist in your Firestore database.');
      } else {
        alert(`❌ Error loading admin data: ${error.message}\n\nPlease check the browser console for more details.`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleStatusUpdate = async (adId, newStatus) => {
    try {
      await updateDoc(doc(db, 'ads', adId), { 
        status: newStatus,
        updatedAt: new Date(),
        updatedBy: auth.currentUser?.email || 'admin'
      });
      
      // Update local state
      setAds(ads.map(ad => ad.id === adId ? { ...ad, status: newStatus } : ad));
      
      console.log(`✅ Ad status updated to ${newStatus} for ad ID: ${adId}`);
    } catch (error) {
      console.error('Error updating ad status:', error);
      alert(`Error updating ad status: ${error.message}`);
    }
  };

  const handleDeleteAd = async (adId) => {
    if (window.confirm('Are you sure you want to delete this ad? This action cannot be undone.')) {
      try {
        await deleteDoc(doc(db, 'ads', adId));
        setAds(ads.filter(ad => ad.id !== adId));
        console.log(`✅ Ad deleted successfully: ${adId}`);
      } catch (error) {
        console.error('Error deleting ad:', error);
        alert(`Error deleting ad: ${error.message}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="card">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-caribbean-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading admin data...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="card">
          <div className="text-center py-12">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Data</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={handleRefresh}
              className="btn-primary flex items-center space-x-2 mx-auto"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
        <button
          onClick={handleRefresh}
          className="btn-secondary flex items-center space-x-2"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                {locationFilter ? `Ads in ${locationFilter}` : 'Total Ads'}
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {ads.filter(ad => !locationFilter || ad.location === locationFilter).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Ads</p>
              <p className="text-2xl font-bold text-gray-900">
                {ads.filter(ad => ad.status === 'pending' && (!locationFilter || ad.location === locationFilter)).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Ads</p>
              <p className="text-2xl font-bold text-gray-900">
                {ads.filter(ad => ad.status === 'active' && (!locationFilter || ad.location === locationFilter)).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Eye className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Top Location</p>
              <p className="text-2xl font-bold text-gray-900">
                {(() => {
                  const locationCounts = ads.reduce((acc, ad) => {
                    if (ad.location) {
                      acc[ad.location] = (acc[ad.location] || 0) + 1;
                    }
                    return acc;
                  }, {});
                  const topLocation = Object.entries(locationCounts).sort(([,a], [,b]) => b - a)[0];
                  return topLocation ? topLocation[0].split(' ')[0] : 'N/A';
                })()}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <CreditCard className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Paid Ads</p>
              <p className="text-2xl font-bold text-gray-900">
                {ads.filter(ad => ad.paymentStatus === 'paid').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('ads')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'ads'
                  ? 'border-caribbean-500 text-caribbean-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Ad Submissions ({ads.length})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-caribbean-500 text-caribbean-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Users ({users.length})
            </button>
          </nav>
        </div>

        {/* Ads Tab */}
        {activeTab === 'ads' && (
          <div className="space-y-4">
            {/* Location Filter */}
            <div className="flex items-center space-x-4 mb-4">
              <label className="text-sm font-medium text-gray-700">Filter by Location:</label>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-caribbean-500 focus:border-transparent"
              >
                <option value="">All Locations</option>
                <option value="Anguilla">Anguilla</option>
                <option value="Antigua & Barbuda">Antigua & Barbuda</option>
                <option value="Dominica">Dominica</option>
                <option value="Grenada">Grenada</option>
                <option value="Montserrat">Montserrat</option>
                <option value="Saint Kitts & Nevis">Saint Kitts & Nevis</option>
                <option value="Saint Vincent & Grenadines">Saint Vincent & Grenadines</option>
              </select>
              {locationFilter && (
                <button
                  onClick={() => setLocationFilter('')}
                  className="text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Clear Filter
                </button>
              )}
            </div>

            {ads.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No ad submissions found.</p>
              </div>
            ) : (
              ads
                .filter(ad => !locationFilter || ad.location === locationFilter)
                .map((ad) => (
                <div key={ad.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {ad.adTitle || 'Untitled Ad'}
                          {ad.location && (
                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                              📍 {ad.location}
                            </span>
                          )}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          ad.status === 'active' ? 'bg-green-100 text-green-800' :
                          ad.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {ad.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <p><strong>Business:</strong> {ad.businessName}</p>
                          <p><strong>Contact:</strong> {ad.fullName} ({ad.email})</p>
                          <p><strong>Phone:</strong> {ad.phone}</p>
                          <p><strong>Location:</strong> {ad.location || 'Not specified'}</p>
                          {ad.paymentStatus && (
                            <p><strong>Payment:</strong> 
                              <span className={`ml-1 px-2 py-0.5 rounded text-xs font-medium ${
                                ad.paymentStatus === 'paid' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                💳 {ad.paymentStatus === 'paid' ? 'Paid' : 'Payment Pending'}
                              </span>
                            </p>
                          )}
                        </div>
                        <div>
                          <p><strong>Package:</strong> {ad.selectedPackage}</p>
                          <p><strong>Plan:</strong> {ad.selectedPlan}</p>
                          <p><strong>Price:</strong> {convertPrice(ad.price)}</p>
                          <p><strong>Banner:</strong> {ad.bannerUploadMethod === 'plan-a' ? 'We Create' : 'Google Drive'}</p>
                          {ad.paymentId && (
                            <p><strong>Payment ID:</strong> <span className="text-xs font-mono">{ad.paymentId}</span></p>
                          )}
                        </div>
                      </div>

                      {ad.createdAt && (
                        <div className="mt-2 text-xs text-gray-500">
                          Submitted: {format(ad.createdAt, 'MMM dd, yyyy HH:mm')}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => setSelectedAd(ad)}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      <select
                        value={ad.status}
                        onChange={(e) => handleStatusUpdate(ad.id, e.target.value)}
                        className="text-xs border rounded px-2 py-1"
                      >
                        <option value="pending">Pending</option>
                        <option value="active">Active</option>
                        <option value="rejected">Rejected</option>
                      </select>

                      <button
                        onClick={() => handleDeleteAd(ad.id)}
                        className="p-2 text-red-400 hover:text-red-600 transition-colors"
                        title="Delete Ad"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            {users.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No users found.</p>
              </div>
            ) : (
              users.map((user) => (
                <div key={user.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {user.fullName}
                      </h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-sm text-gray-600">{user.businessName}</p>
                      <p className="text-sm text-gray-600">{user.phone}</p>
                      <p className="text-sm text-gray-600">Location: {user.location || 'Not specified'}</p>
                      {user.createdAt && (
                        <p className="text-xs text-gray-500 mt-1">
                          Registered: {format(user.createdAt, 'MMM dd, yyyy HH:mm')}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                        {user.userType || 'business_owner'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Location Breakdown */}
      <div className="card mt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Location Breakdown
          {locationFilter && (
            <span className="text-sm font-normal text-gray-500 ml-2">
              (Filtered: {locationFilter})
            </span>
          )}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {['Anguilla', 'Antigua & Barbuda', 'Dominica', 'Grenada', 'Montserrat', 'Saint Kitts & Nevis', 'Saint Vincent & Grenadines'].map((location) => {
            const locationAds = ads.filter(ad => ad.location === location);
            const activeAds = locationAds.filter(ad => ad.status === 'active');
            const pendingAds = locationAds.filter(ad => ad.status === 'pending');
            
            // If filtering by location, only show the selected location
            if (locationFilter && location !== locationFilter) return null;
            
            return (
              <div key={location} className={`border rounded-lg p-4 ${locationFilter ? 'bg-caribbean-50 border-caribbean-200' : 'bg-gray-50'}`}>
                <h4 className="font-medium text-gray-900 mb-2">{location}</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Total Ads:</span>
                    <span className="font-medium">{locationAds.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active:</span>
                    <span className="text-green-600 font-medium">{activeAds.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending:</span>
                    <span className="text-yellow-600 font-medium">{pendingAds.length}</span>
                  </div>
                </div>
              </div>
            );
          }).filter(Boolean)}
        </div>
      </div>

      {/* Ad Detail Modal */}
      {selectedAd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{selectedAd.adTitle || 'Ad Details'}</h2>
                <button
                  onClick={() => setSelectedAd(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900">Business Information</h3>
                  <p className="text-gray-600">{selectedAd.businessName}</p>
                  <p className="text-gray-600">{selectedAd.fullName} - {selectedAd.email}</p>
                  <p className="text-gray-600">{selectedAd.phone}</p>
                  <p className="text-gray-600">Location: {selectedAd.location || 'Not specified'}</p>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900">Ad Details</h3>
                  <p className="text-gray-600">Package: {selectedAd.selectedPackage}</p>
                  <p className="text-gray-600">Plan: {selectedAd.selectedPlan}</p>
                  <p className="text-gray-600">Price: {convertPrice(selectedAd.price)}</p>
                  <p className="text-gray-600">Status: {selectedAd.status}</p>
                </div>

                {selectedAd.websiteLink && (
                  <div>
                    <h3 className="font-medium text-gray-900">Website Link</h3>
                    <a href={selectedAd.websiteLink} target="_blank" rel="noopener noreferrer" className="text-caribbean-600 hover:underline">
                      {selectedAd.websiteLink}
                    </a>
                  </div>
                )}

                {/* Banner Information */}
                <div>
                  <h3 className="font-medium text-gray-900">Banner Information</h3>
                  
                  {/* Banner Upload Method */}
                  <p className="text-gray-600 mb-2">
                    <strong>Method:</strong> {selectedAd.bannerUploadMethod === 'plan-a' ? 'We Create Banner' : 'Google Drive Link'}
                  </p>

                  {/* Banner URL or Google Drive Link */}
                  {selectedAd.bannerUrl && selectedAd.bannerUrl !== 'banner-to-be-created' && (
                    <div className="mb-2">
                      <p className="text-gray-600">
                        <strong>Banner URL:</strong>
                      </p>
                      <a 
                        href={selectedAd.bannerUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-caribbean-600 hover:underline break-all"
                      >
                        {selectedAd.bannerUrl}
                      </a>
                    </div>
                  )}

                  {/* Google Drive Link */}
                  {selectedAd.bannerDriveLink && (
                    <div className="mb-2">
                      <p className="text-gray-600">
                        <strong>Google Drive Link:</strong>
                      </p>
                      <a 
                        href={selectedAd.bannerDriveLink} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-caribbean-600 hover:underline break-all"
                      >
                        {selectedAd.bannerDriveLink}
                      </a>
                    </div>
                  )}

                  {/* Banner Preview */}
                  {selectedAd.bannerUrl && selectedAd.bannerUrl !== 'banner-to-be-created' && (
                    <div className="mt-3">
                      <p className="text-gray-600 mb-2"><strong>Banner Preview:</strong></p>
                      <img 
                        src={selectedAd.bannerUrl} 
                        alt="Ad Banner" 
                        className="max-w-full h-auto rounded border"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                      <div className="hidden text-gray-500 text-sm mt-2 p-2 bg-gray-100 rounded">
                        <p>⚠️ Banner image could not be loaded</p>
                        <p>This may be due to:</p>
                        <ul className="list-disc list-inside ml-2 mt-1">
                          <li>Google Drive file permissions</li>
                          <li>Invalid or expired link</li>
                          <li>File format not supported</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Plan A - Banner to be Created */}
                  {selectedAd.bannerUrl === 'banner-to-be-created' && (
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                      <p className="text-blue-800 text-sm">
                        🎨 <strong>Banner Status:</strong> Will be created by our design team
                      </p>
                      <p className="text-blue-600 text-xs mt-1">
                        Based on your requirements and website theme
                      </p>
                    </div>
                  )}
                </div>

                {/* Brand Logo */}
                {selectedAd.brandLogoUrl && (
                  <div>
                    <h3 className="font-medium text-gray-900">Brand Logo</h3>
                    <img 
                      src={selectedAd.brandLogoUrl} 
                      alt="Brand Logo" 
                      className="max-w-32 h-auto rounded border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                    <div className="hidden text-gray-500 text-sm mt-2 p-2 bg-gray-100 rounded">
                      <p>⚠️ Brand logo could not be loaded</p>
                    </div>
                  </div>
                )}

                {/* Additional Images */}
                {selectedAd.additionalImageUrls && selectedAd.additionalImageUrls.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900">Additional Images ({selectedAd.additionalImageUrls.length})</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                      {selectedAd.additionalImageUrls.map((imageUrl, index) => (
                        <div key={index} className="relative">
                          <img 
                            src={imageUrl} 
                            alt={`Additional Image ${index + 1}`} 
                            className="w-full h-24 object-cover rounded border"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'block';
                            }}
                          />
                          <div className="hidden absolute inset-0 bg-gray-100 rounded flex items-center justify-center">
                            <span className="text-gray-500 text-xs text-center px-2">
                              Image {index + 1}<br/>Not Available
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedAd.additionalInstructions && (
                  <div>
                    <h3 className="font-medium text-gray-900">Additional Instructions</h3>
                    <p className="text-gray-600">{selectedAd.additionalInstructions}</p>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Created: {selectedAd.createdAt ? format(selectedAd.createdAt, 'MMM dd, yyyy HH:mm') : 'Unknown'}</span>
                  {selectedAd.expiresAt && (
                    <span>Expires: {format(selectedAd.expiresAt, 'MMM dd, yyyy HH:mm')}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel; 