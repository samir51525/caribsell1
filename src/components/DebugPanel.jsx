import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

const DebugPanel = () => {
  const [ads, setAds] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all ads
        const adsQuery = query(collection(db, 'ads'), orderBy('createdAt', 'desc'));
        const adsSnapshot = await getDocs(adsQuery);
        const adsData = adsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          expiresAt: doc.data().expiresAt?.toDate()
        }));

        // Fetch all users
        const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const usersSnapshot = await getDocs(usersQuery);
        const usersData = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate()
        }));

        setAds(adsData);
        setUsers(usersData);
      } catch (error) {
        console.error('Error fetching debug data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div>Loading debug data...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Debug Panel</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ads Section */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Ads ({ads.length})</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {ads.map((ad) => (
              <div key={ad.id} className="border p-3 rounded">
                <div className="font-medium">{ad.adTitle || 'No Title'}</div>
                <div className="text-sm text-gray-600">
                  <div>Email: {ad.email || ad.userEmail || 'No Email'}</div>
                  <div>Status: {ad.status || 'No Status'}</div>
                  <div>Created: {ad.createdAt ? ad.createdAt.toLocaleString() : 'No Date'}</div>
                  <div>User ID: {ad.userId || 'No User ID'}</div>
                </div>
              </div>
            ))}
            {ads.length === 0 && (
              <div className="text-gray-500">No ads found</div>
            )}
          </div>
        </div>

        {/* Users Section */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Users ({users.length})</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {users.map((user) => (
              <div key={user.id} className="border p-3 rounded">
                <div className="font-medium">{user.fullName || 'No Name'}</div>
                <div className="text-sm text-gray-600">
                  <div>Email: {user.email || 'No Email'}</div>
                  <div>Business: {user.businessName || 'No Business'}</div>
                  <div>Type: {user.userType || 'No Type'}</div>
                  <div>Created: {user.createdAt ? user.createdAt.toLocaleString() : 'No Date'}</div>
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <div className="text-gray-500">No users found</div>
            )}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="card mt-6">
        <h2 className="text-xl font-semibold mb-4">Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <div className="text-2xl font-bold text-blue-600">{ads.length}</div>
            <div className="text-sm text-gray-600">Total Ads</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">{users.length}</div>
            <div className="text-sm text-gray-600">Total Users</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-600">
              {ads.filter(ad => ad.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">Pending Ads</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">
              {ads.filter(ad => ad.userId).length}
            </div>
            <div className="text-sm text-gray-600">Linked Ads</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugPanel; 