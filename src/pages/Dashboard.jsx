import React, { useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchDashboardMetrics } from '../features/user/userSlice'; // Adjust the path as necessary


function Dashboard() {
    const dispatch = useDispatch();
    
    // --- Redux State Selectors ---
    const user = useSelector((state) => state.auth.user);
    const roleCounts = useSelector((state) => state.dashboard.roleCounts);
    const status = useSelector((state) => state.dashboard.status);
    const error = useSelector((state) => state.dashboard.error);

    // Conditionally logging the user object only if it exists
   

    // --- API Call on Mount ---
    useEffect(() => {
        // Only fetch if the status is 'idle' (or if we want to refresh on every mount)
        if (status === 'idle') {
            dispatch(fetchDashboardMetrics());
        }
    }, [status, dispatch]);
    
    // --- Dynamic Metric Cards Calculation ---
    // Use useMemo to recalculate metrics only when roleCounts changes
 const displayMetrics = useMemo(() => {
    // 1. Defensively extract the raw array data. 
    // This ensures rawData is always an array (either the metrics array or []).
    // Note: Assuming the roleCounts object itself holds the data, or the metrics are inside a 'data' key.
    // Based on your code, we assume the metrics are nested under 'data'. If not, remove the ?.data.
    const rawData = roleCounts?.data ?? []; 

    // 2. Map the raw data to metric cards
    const userRoleMetrics = rawData.map(item => ({
        title: `${item.role.charAt(0).toUpperCase() + item.role.slice(1)} Users`,
        // Use the count directly for value before formatting
        value: item.count.toLocaleString(), 
        icon: '👤',
        colorClass: item.role === 'landlord' ? 'red' : item.role === 'tenant' ? 'green' : 'users'
    }));

    // 3. Calculate total users
    // Since userRoleMetrics is guaranteed to be an array (even if empty), reduce won't fail.
    const totalUsers = userRoleMetrics.reduce((sum, metric) => 
        // We must remove commas before parsing the integer
        sum + parseInt(metric.value.replace(/,/g, ''), 10), 
        0
    );

    // 4. Create the Total Users card
    const totalUsersMetric = { 
        title: 'Total Users', 
        value: totalUsers.toLocaleString(), 
        icon: '👥', 
        colorClass: 'users' 
    };
    
    // If no role data was available (rawData was []), only return the Total User count (which will be 0)
    // or return an empty array if you prefer no cards at all. We return the total metric for consistency.
    if (userRoleMetrics.length === 0) {
        return [totalUsersMetric];
    }
    
    // 5. Combine and return
    return [totalUsersMetric, ...userRoleMetrics];

}, [roleCounts]); // Dependency remains roleCounts


    // --- Loading and Error States ---
    if (status === 'loading') {
        return <div className="dashboard-content"><h2>Loading Dashboard Data...</h2><p>Please wait.</p></div>;
    }

    if (status === 'failed') {
        return <div className="dashboard-content"><h2>Data Load Failed</h2><p style={{ color: 'red' }}>Error: {error}</p></div>;
    }
    
    return (
        <div className="dashboard-content">
            {/* Main Title Area */}
            <h1>🚀 Dashboard Overview</h1>

            {/* Welcome Card (Utilizing the general card style) */}
            <div className="dashboard-welcome" style={{ marginBottom: '30px' }}>
                <h2>Welcome Back, {user?.name || 'Admin'}!</h2>
                <p style={{ color: 'var(--text-dark)', opacity: 0.8 }}>
                    You are currently logged in as a <strong>{user?.role}</strong>. 
                    Your dashboard provides a quick summary of key operational metrics.
                </p>
            </div>
            
            {/* Metric Cards Grid */}
            <div className="dashboard-grid">
                {displayMetrics.map((metric, index) => (
                    <div key={index} className={`metric-card ${metric.colorClass}`}>
                        <h4>{metric.title}</h4>
                        <span className="metric-value">{metric.icon} {metric.value}</span>
                    </div>
                ))}
            </div>
            
            {/* Placeholder for future charts/tables */}
          
        </div>
    );
}

export default Dashboard;