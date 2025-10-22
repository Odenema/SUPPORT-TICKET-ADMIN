import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [editingTicketId, setEditingTicketId] = useState(null);
  const [editStatus, setEditStatus] = useState("");

  const token = JSON.parse(localStorage.getItem("user"))?.token;

  // Fetch users and tickets
  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersRes = await axios.get("/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const ticketsRes = await axios.get("/api/admin/tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(usersRes.data);
        setTickets(ticketsRes.data);
      } catch (err) {
        toast.error(err.response?.data?.message || "Error loading data");
      }
    };
    fetchData();
  }, [token]);

  // Delete ticket
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this ticket?")) {
      try {
        await axios.delete(`/api/admin/tickets/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTickets(tickets.filter((t) => t._id !== id));
        toast.success("Ticket deleted successfully");
      } catch (err) {
        toast.error(err.response?.data?.message || "Delete failed");
      }
    }
  };

  // Update ticket
  const handleUpdate = async (id) => {
    try {
      await axios.put(
        `/api/admin/tickets/${id}`,
        { status: editStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("Ticket updated successfully");
      setEditingTicketId(null);
      setEditStatus("");
      const updatedTickets = await axios.get("/api/admin/tickets", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTickets(updatedTickets.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Admin Dashboard</h1>

      {/* USERS SECTION */}
      <h2>All Users</h2>
      {users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Followers</th>
              <th>Following</th>
              <th>Upline</th>
              <th>Referrals</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.isAdmin ? "Admin" : "User"}</td>
                <td>{u.followers?.length || 0}</td>
                <td>{u.following?.length || 0}</td>
                <td>
                  {u.upline ? (
                    <>
                      {u.upline.name} ({u.upline.email})
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  {u.referrals && u.referrals.length > 0 ? (
                    u.referrals.map((r, i) => (
                      <span key={r._id}>
                        {r.name} ({r.email})
                        {i < u.referrals.length - 1 ? ", " : ""}
                      </span>
                    ))
                  ) : (
                    "No referrals"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* TICKETS SECTION */}
      <h2 style={{ marginTop: "40px" }}>All Tickets</h2>
      {tickets.length === 0 ? (
        <p>No tickets found.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Description</th>
              <th>User</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t._id}>
                <td>{t.product}</td>
                <td>{t.description}</td>
                <td>{t.user?.email}</td>
                <td>
                  {editingTicketId === t._id ? (
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      <option value="">Select status</option>
                      <option value="new">New</option>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                  ) : (
                    t.status
                  )}
                </td>
                <td>
                  {editingTicketId === t._id ? (
                    <>
                      <button onClick={() => handleUpdate(t._id)}>Save</button>
                      <button
                        onClick={() => {
                          setEditingTicketId(null);
                          setEditStatus("");
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setEditingTicketId(t._id);
                          setEditStatus(t.status);
                        }}
                      >
                        Edit
                      </button>
                      <button onClick={() => handleDelete(t._id)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminDashboard;
