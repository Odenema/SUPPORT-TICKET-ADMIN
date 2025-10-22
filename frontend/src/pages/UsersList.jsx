import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

function UsersList() {
  const [users, setUsers] = useState([]);
  const { user } = useSelector((state) => state.auth);

  // ✅ Fetch all users (admin sees all via /api/admin/users, normal user via /api/users)
  const fetchUsers = async () => {
    try {
      const endpoint =
        user.role === "admin" ? "/api/admin/users" : "/api/users";

      const res = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Failed to fetch users:", data.message || res.statusText);
        setUsers([]);
        return;
      }

      // ✅ For normal users, mark who they are following
      const updatedUsers = Array.isArray(data)
        ? data.map((u) => ({
            ...u,
            isFollowing: user.following?.includes(u._id),
          }))
        : [];

      setUsers(updatedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      setUsers([]);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ Follow / Unfollow Toggle
  const handleFollowToggle = async (id, isFollowing) => {
    try {
      const endpoint = isFollowing
        ? `/api/users/${id}/unfollow`
        : `/api/users/${id}/follow`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Follow action failed");

      alert(data.message);
      fetchUsers();
    } catch (error) {
      console.error("Error toggling follow:", error);
      alert("Unable to complete action.");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>All Users</h2>

      {users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        users.map((u) => (
          <div
            key={u._id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "400px",
              marginBottom: "10px",
              border: "1px solid #ddd",
              padding: "8px",
              borderRadius: "6px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div>
              <strong>{u.name}</strong>
              <div style={{ fontSize: "12px", color: "#555" }}>
                {u.followers?.length || 0} Followers •{" "}
                {u.following?.length || 0} Following
              </div>
              {u.upline && (
                <div style={{ fontSize: "12px", color: "#888" }}>
                  Upline: {u.upline?.name || "N/A"}
                </div>
              )}
              {u.referrals && u.referrals.length > 0 && (
                <div style={{ fontSize: "12px", color: "green" }}>
                  Referrals: {u.referrals.length}
                </div>
              )}
            </div>

            {u._id !== user._id && (
              <button
                onClick={() => handleFollowToggle(u._id, u.isFollowing)}
                style={{
                  padding: "6px 12px",
                  backgroundColor: u.isFollowing ? "gray" : "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                {u.isFollowing ? "Unfollow" : "Follow"}
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default UsersList;
