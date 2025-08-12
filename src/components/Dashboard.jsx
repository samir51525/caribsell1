import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useCurrency } from '../contexts/CurrencyContext';
import { Calendar, DollarSign, Eye, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = ({ user }) => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationFilter, setLocationFilter] = useState('');
  const { convertPrice } = useCurrency();

  useEffect(() => {
    const fetchAds = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('🔍 Fetching ads for user:', user.email);
        
        // Try to fetch ads by user ID first (for authenticated users)
        let q;
        if (user.uid) {
          try {
            q = query(
              collection(db, 'ads'),
              where('userId', '==', user.uid),
              orderBy('createdAt', 'desc')
            );
            console.log('📊 Using UID-based query');
          } catch (uidError) {
            console.log('⚠️ UID query failed, falling back to email-based query');
            q = query(
              collection(db, 'ads'),
              where('userEmail', '==', user.email),
              orderBy('createdAt', 'desc')
            );
          }
        } else {
          // Fallback to email-based filtering
          q = query(
            collection(db, 'ads'),
            where('userEmail', '==', user.email),
            orderBy('createdAt', 'desc')
          );
          console.log('📊 Using email-based query');
        }
        
        const querySnapshot = await getDocs(q);
        const adsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          expiresAt: doc.data().expiresAt?.toDate()
        }));
        
        setAds(adsData);
        console.log('✅ Ads fetched successfully:', adsData.length, 'ads found');
        
      } catch (error) {
        console.error('❌ Error fetching ads:', error);
        
        // If the query fails, try fetching all ads and filter client-side
        try {
          console.log('🔄 Trying fallback fetch...');
          const allAdsQuery = query(collection(db, 'ads'), orderBy('createdAt', 'desc'));
          const allAdsSnapshot = await getDocs(allAdsQuery);
          const allAdsData = allAdsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
            expiresAt: doc.data().expiresAt?.toDate()
          }));
          
          // Filter by email
          const filteredAds = allAdsData.filter(ad => 
            ad.userEmail === user.email || 
            ad.email === user.email ||
            ad.businessOwnerEmail === user.email
          );
          
          setAds(filteredAds);
          console.log('✅ Fallback fetch successful:', filteredAds.length, 'ads found');
          
        } catch (fallbackError) {
          console.error('❌ Fallback fetch also failed:', fallbackError);
          setError('Failed to load your ads. Please try refreshing the page.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (user && user.email) {
      fetchAds();
    }
  }, [user.email, user.uid]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      case 'expired':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle size={16} />;
      case 'pending':
        return <Clock size={16} />;
      case 'rejected':
        return <XCircle size={16} />;
      case 'expired':
        return <XCircle size={16} />;
      default:
        return <AlertCircle size={16} />;
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return format(date, 'MMM dd, yyyy');
  };

  const isExpired = (expiresAt) => {
    if (!expiresAt) return false;
    return new Date() > expiresAt;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-caribbean-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading your ads...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="card">
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Ads</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Dashboard</h1>
        <p className="text-gray-600">Manage and track your CaribSell1 Elite Ads</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-caribbean-100 rounded-lg">
              <Eye className="h-6 w-6 text-caribbean-600" />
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
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Ads</p>
              <p className="text-2xl font-bold text-gray-900">
                {ads.filter(ad => ad.status === 'active' && !isExpired(ad.expiresAt) && (!locationFilter || ad.location === locationFilter)).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {ads.filter(ad => ad.status === 'pending' && (!locationFilter || ad.location === locationFilter)).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Expired</p>
              <p className="text-2xl font-bold text-gray-900">
                {ads.filter(ad => isExpired(ad.expiresAt) && (!locationFilter || ad.location === locationFilter)).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ads List */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Your Ads</h2>
          <a href="/" className="btn-primary">
            Create New Ad
          </a>
        </div>

        {/* Location Filter */}
        <div className="flex items-center space-x-4 mb-6">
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
          <div className="text-center py-12">
            <Eye className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No ads yet</h3>
            <p className="text-gray-600 mb-6">Get started by creating your first Elite Ad</p>
            <a href="/" className="btn-primary">
              Create Your First Ad
            </a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ad Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Package
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {ads
                  .filter(ad => !locationFilter || ad.location === locationFilter)
                  .map((ad) => (
                  <tr key={ad.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">
                        {ad.adTitle}
                        {ad.location && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            📍 {ad.location}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">{ad.businessName}</div>
                      {ad.paymentStatus && (
                        <div className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${
                          ad.paymentStatus === 'paid' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          💳 {ad.paymentStatus === 'paid' ? 'Paid' : 'Payment Pending'}
                        </div>
                      )}
                      {ad.bannerUrl && ad.bannerUrl !== 'banner-to-be-created' && (
                        <a 
                          href={ad.bannerUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-caribbean-600 hover:text-caribbean-700"
                        >
                          View Banner
                        </a>
                      )}
                      {ad.bannerUrl === 'banner-to-be-created' && (
                        <span className="text-xs text-blue-600">
                          🎨 Banner will be created
                        </span>
                      )}
                      {ad.bannerDriveLink && (
                        <a 
                          href={ad.bannerDriveLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-green-600 hover:text-green-700 block mt-1"
                        >
                          📁 Google Drive Link
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">
                        {ad.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 capitalize">
                        {ad.selectedPackage?.replace('-', ' ')}
                      </div>
                      <div className="text-sm text-gray-500 capitalize">
                        {ad.selectedPlan?.replace('-', ' ')}
                      </div>
                      <div className="text-xs text-gray-400">
                        {ad.bannerUploadMethod === 'plan-a' ? '🎨 We Create' : '📁 Google Drive'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        ad.paymentStatus === 'paid' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        💳 {ad.paymentStatus === 'paid' ? 'Paid' : 'Payment Pending'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(ad.status)}`}>
                        {getStatusIcon(ad.status)}
                        <span className="ml-1 capitalize">{ad.status}</span>
                      </span>
                      {isExpired(ad.expiresAt) && (
                        <div className="text-xs text-red-600 mt-1">Expired</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>Created: {formatDate(ad.createdAt)}</div>
                      <div>Expires: {formatDate(ad.expiresAt)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <DollarSign size={14} className="text-caribbean-600 mr-1" />
                        {convertPrice(ad.price)} XCD
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Location Statistics */}
      {ads.length > 0 && (
        <div className="card mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Ads by Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {['Anguilla', 'Antigua & Barbuda', 'Dominica', 'Grenada', 'Montserrat', 'Saint Kitts & Nevis', 'Saint Vincent & Grenadines'].map((location) => {
              const locationAds = ads.filter(ad => ad.location === location);
              if (locationAds.length === 0) return null;
              
              const activeAds = locationAds.filter(ad => ad.status === 'active' && !isExpired(ad.expiresAt));
              const pendingAds = locationAds.filter(ad => ad.status === 'pending');
              
              return (
                <div key={location} className="border rounded-lg p-4 bg-gray-50">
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
      )}

      {/* Information Panel */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ad Management</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <span className="w-1 h-1 bg-caribbean-600 rounded-full mr-2 mt-2"></span>
              Ads remain on file for three months after expiry
            </li>
            <li className="flex items-start">
              <span className="w-1 h-1 bg-caribbean-600 rounded-full mr-2 mt-2"></span>
              You can renew expired ads from your dashboard
            </li>
            <li className="flex items-start">
              <span className="w-1 h-1 bg-caribbean-600 rounded-full mr-2 mt-2"></span>
              Contact support for any changes to active ads
            </li>
          </ul>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Need Help?</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <p>For questions about your ads or account:</p>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="font-medium">Contact Support</p>
              <p>Email: support@caribsell1.com</p>
              <p>Phone: +1 (XXX) XXX-XXXX</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 