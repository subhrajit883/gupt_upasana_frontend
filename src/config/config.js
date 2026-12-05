export const BASE_URL = import.meta.env.VITE_API_URL || "";

export const authUrl = {
    login: `${BASE_URL}/api/auth/login`,
    register: `${BASE_URL}/api/auth/register`,
    adminLogin: `${BASE_URL}/api/admin/login`,
    logout: `${BASE_URL}/api/auth/logout`,
    me: `${BASE_URL}/api/auth/me`,
    changePassword: `${BASE_URL}/api/auth/changePassword`,
    forgotPassword: `${BASE_URL}/api/auth/forgot-password`,
    resetPassword: `${BASE_URL}/api/auth/reset-password`,
    adminChangePassword: `${BASE_URL}/api/auth/change-password`,
    allUser: `${BASE_URL}/api/users`
};

export const bookVisitUrl = {
    create: `${BASE_URL}/api/bookVisits`,
    getbyUser: `${BASE_URL}/api/bookVisits/my`,
    getbyAdmin: `${BASE_URL}/api/bookVisits/admin/all`,
    statusByAdmin: `${BASE_URL}/api/bookVisits/admin/status`,
    me: `${BASE_URL}/api/bookVisits/my`
};

export const reviewUrl = {
    create: `${BASE_URL}/api/reviews`,
}
export const pujaUpdatesUrl = {
    get: `${BASE_URL}/api/puja-updates`,
    adminGetAll: `${BASE_URL}/api/puja-updates/admin/all`,
    create: `${BASE_URL}/api/puja-updates`,
    update: (id) => `${BASE_URL}/api/puja-updates/${id}`,
    delete: (id) => `${BASE_URL}/api/puja-updates/${id}`,
    publish: (id) => `${BASE_URL}/api/puja-updates/${id}/publish`,
    sendPush: (id) => `${BASE_URL}/api/puja-updates/${id}/send-push`,
    vapidKey: `${BASE_URL}/api/puja-updates/vapid-key`,
    subscribe: `${BASE_URL}/api/puja-updates/subscribe`,
    unsubscribe: `${BASE_URL}/api/puja-updates/unsubscribe`,
    testPush: `${BASE_URL}/api/puja-updates/test-push`,
};

export const donationUrl = {
    packages: `${BASE_URL}/api/packages`,
    createOrder: `${BASE_URL}/api/donations/create-order`,
    verifyPayment: `${BASE_URL}/api/donations/verify-payment`,
    my: `${BASE_URL}/api/donations/my`,
    getById: (id) => `${BASE_URL}/api/donations/${id}`,
    adminGetAll: `${BASE_URL}/api/donations/admin/all`,
};

export const serviceUrl = {
    packages: `${BASE_URL}/api/services`,
    adminAll: `${BASE_URL}/api/services/admin/all`,
    subCategories: `${BASE_URL}/api/service-sub-categories`,
    subCategory: (id) => `${BASE_URL}/api/service-sub-categories/${id}`,
    getById: (id) => `${BASE_URL}/api/services/${id}`,
    create: `${BASE_URL}/api/services`,
    update: (id) => `${BASE_URL}/api/services/${id}`,
    delete: (id) => `${BASE_URL}/api/services/${id}`,
};

export const serviceCategoryUrl = {
    list: `${BASE_URL}/api/service-categories`,
    create: `${BASE_URL}/api/service-categories`,
    update: (id) => `${BASE_URL}/api/service-categories/${id}`,
    delete: (id) => `${BASE_URL}/api/service-categories/${id}`,
};

export const serviceBookingUrl = {
    createOrder: `${BASE_URL}/api/service-bookings/create-order`,
    verifyPayment: `${BASE_URL}/api/service-bookings/verify-payment`,
    my: `${BASE_URL}/api/service-bookings/my`,
    getById: (id) => `${BASE_URL}/api/service-bookings/${id}`,
    adminGetAll: `${BASE_URL}/api/service-bookings/admin/all`,
    adminGetById: (id) => `${BASE_URL}/api/service-bookings/admin/${id}`,
    updateStatus: (id) => `${BASE_URL}/api/service-bookings/${id}/status`,
};