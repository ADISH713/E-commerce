import api from './api';

const mapUser = (user) => ({
    ...user,
    id: user._id,
    blocked: user.isBlocked,
});

export const getAdminUsers = async (params) => {
    const { data } = await api.get('/admin/users', { params });
    const { users, ...rest } = data.data;
    return { ...rest, users: users.map(mapUser) };
};

export const setUserBlocked = async (id, isBlocked) => {
    const { data } = await api.patch(`/admin/users/${id}/status`, { isBlocked });
    return mapUser(data.data);
};

export const getUsers = async () => {
    const { users } = await getAdminUsers({ limit: 100 });
    return users;
};