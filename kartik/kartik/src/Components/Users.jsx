import React, { useEffect, useState } from 'react';
import {
  FaUsersCog,
  FaUserShield,
  FaSave,
  FaSyncAlt
} from 'react-icons/fa';
import {
  DEFAULT_ROLE_PERMISSIONS,
  ROLES,
  SUPER_ADMIN_EMAIL,
  formatRoleLabel,
  getAuthHeaders,
  getRoleDeniedMessage,
  getUserRole,
  hasPermission
} from '../utils/rbac';
import './Users.css';

function Users() {
  const [users, setUsers] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState({});
  const [selectedPermissions, setSelectedPermissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const API_URL = process.env.REACT_APP_API_URL;
  const currentRole = getUserRole();

  const parseJsonSafe = async (res) => {
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      const res = await fetch(`${API_URL}/api/users`, {
        headers: getAuthHeaders()
      });

      const data = await parseJsonSafe(res);

      if (!res.ok || !data) {
        if (!data) {
          setErrorMsg(
            `Backend at ${API_URL} does not support /api/users yet (status ${res.status}). Please restart "npm start" in kartik/kartik or redeploy Database/.`
          );
        } else if (res.status === 401) {
          setErrorMsg(
            `${data.message || 'Unauthorized'}. Please Logout and Login again to activate your session token.`
          );
        } else {
          setErrorMsg(
            data.message || 'You do not have permission to view users.'
          );
        }
        setUsers([]);
        return;
      }

      const list = Array.isArray(data) ? data : [];
      setUsers(list);

      const roleMap = {};
      const permMap = {};
      list.forEach((u) => {
        const role = u.role || ROLES.VIEWER;
        roleMap[u._id] = role;
        permMap[u._id] = {
          create: Boolean(u.permissions?.create),
          edit: Boolean(u.permissions?.edit),
          delete: Boolean(u.permissions?.delete)
        };
      });
      setSelectedRoles(roleMap);
      setSelectedPermissions(permMap);
    } catch (err) {
      console.error('Error fetching users:', err);
      setErrorMsg(`Failed to reach backend (${API_URL}).`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRoleChange = (userId, newRole) => {
    setSelectedRoles((prev) => ({
      ...prev,
      [userId]: newRole
    }));
    setSelectedPermissions((prev) => ({
      ...prev,
      [userId]: { ...DEFAULT_ROLE_PERMISSIONS[newRole] }
    }));
  };

  const handlePermissionToggle = (userId, key) => {
    setSelectedPermissions((prev) => ({
      ...prev,
      [userId]: {
        ...(prev[userId] || { create: false, edit: false, delete: false }),
        [key]: !prev[userId]?.[key]
      }
    }));
  };

  const handleUpdateRole = async (user) => {
    if (!hasPermission('manage_users')) {
      alert(getRoleDeniedMessage('manage user roles and permissions'));
      return;
    }

    const newRole = selectedRoles[user._id] || ROLES.VIEWER;
    const newPermissions = selectedPermissions[user._id] || {
      create: false,
      edit: false,
      delete: false
    };

    try {
      const res = await fetch(`${API_URL}/api/users/${user._id}/role`, {
        method: 'PUT',
        headers: getAuthHeaders({
          'Content-Type': 'application/json'
        }),
        body: JSON.stringify({ role: newRole, permissions: newPermissions })
      });

      const data = await parseJsonSafe(res);

      if (res.ok) {
        alert('User role and access updated successfully!');
        fetchUsers();
      } else {
        alert(data?.message || 'Failed to update role and access.');
      }
    } catch (err) {
      console.error('Update role error:', err);
      alert('Server error while updating role.');
    }
  };

  return (
    <div className="users-container">
      <div className="users-page-header">
        <div className="users-heading-section">
          <div className="users-title-icon">
            <FaUsersCog />
          </div>

          <div>
            <p className="users-eyebrow">ROLE-BASED ACCESS CONTROL</p>
            <h1>Users & Roles</h1>
            <p className="users-subtitle">
              Your Role: <strong>{formatRoleLabel(currentRole)}</strong> | Super Admin:{' '}
              <strong>{SUPER_ADMIN_EMAIL}</strong>
            </p>
          </div>
        </div>

        <button className="refresh-users-button" onClick={fetchUsers}>
          <FaSyncAlt />
          Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="users-rbac-error">
          <FaUserShield />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="users-table-container">
        {loading ? (
          <p className="users-status-text">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="users-status-text">
            {errorMsg ? 'Unable to load users.' : 'No users found.'}
          </p>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Name</th>
                <th>Email</th>
                <th>Current Role</th>
                <th>Assign Role</th>
                <th>Access Permissions</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, idx) => {
                const isSuperAdminAccount =
                  u.email &&
                  u.email.trim().toLowerCase() ===
                    SUPER_ADMIN_EMAIL.toLowerCase();
                const perms = selectedPermissions[u._id] || {
                  create: false,
                  edit: false,
                  delete: false
                };

                return (
                  <tr key={u._id}>
                    <td>{String(idx + 1).padStart(2, '0')}</td>
                    <td>
                      {`${u.firstName || ''} ${u.lastName || ''}`.trim() ||
                        'User'}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge role-${u.role || 'viewer'}`}>
                        {formatRoleLabel(u.role)}
                      </span>
                    </td>
                    <td>
                      <select
                        className="role-select"
                        value={selectedRoles[u._id] || ROLES.VIEWER}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        disabled={isSuperAdminAccount}
                      >
                        {isSuperAdminAccount ? (
                          <option value={ROLES.SUPER_ADMIN}>Super Admin</option>
                        ) : (
                          <>
                            <option value={ROLES.ADMIN}>Admin</option>
                            <option value={ROLES.EDITOR}>Editor</option>
                            <option value={ROLES.VIEWER}>Viewer</option>
                          </>
                        )}
                      </select>
                    </td>
                    <td>
                      <div className="permission-checks">
                        <label className="perm-label">
                          <input
                            type="checkbox"
                            checked={isSuperAdminAccount ? true : perms.create}
                            onChange={() =>
                              handlePermissionToggle(u._id, 'create')
                            }
                            disabled={isSuperAdminAccount}
                          />
                          Create
                        </label>
                        <label className="perm-label">
                          <input
                            type="checkbox"
                            checked={isSuperAdminAccount ? true : perms.edit}
                            onChange={() =>
                              handlePermissionToggle(u._id, 'edit')
                            }
                            disabled={isSuperAdminAccount}
                          />
                          Edit
                        </label>
                        <label className="perm-label">
                          <input
                            type="checkbox"
                            checked={isSuperAdminAccount ? true : perms.delete}
                            onChange={() =>
                              handlePermissionToggle(u._id, 'delete')
                            }
                            disabled={isSuperAdminAccount}
                          />
                          Delete
                        </label>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="role-save-button"
                        onClick={() => handleUpdateRole(u)}
                        disabled={isSuperAdminAccount}
                      >
                        <FaSave />
                        Update Access
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Users;
