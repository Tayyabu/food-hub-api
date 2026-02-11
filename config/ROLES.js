const ROLES = {
  USER: {
    orders: {
      view: (user, order) => user?.id === order?.customer?.toString(),
      create: true,
      update: false,
      delete: false,
      assignOrder: false,
    },
    users: {
      view: (user, userToview) => user?.id === userToview?._id?.toString(),
      create: true,
      update: false,
      delete: false,
    },
    restaurants: {
      view: true,
      create: false,
      update: false,
      delete: false,
    },
    orderItems: {
      view: (user, orderItem) =>
        user?.id?.toString() === orderItem?.order?.customer?.toString(),
      increament: (user, orderItem) =>
        user?.currentOrderId === orderItem?.order?.toString(),
      decreament: (user, orderItem) =>
        user?.currentOrderId === orderItem?.order?.toString(),
      delete: (user, orderItem) =>
        user?.currentOrderId === orderItem?.order?.toString(),
    },
    products: {
      view: true,
      create: false,
      update: false,
      delete: false,
    },
    categories: {
      view: true,
      create: false,
      update: false,
      delete: false,
    },
  },
  MANAGER: {
    orders: {
      view: (user, order) =>
        order?.restaurant?.owner?.toString() === user?.ownerId,
      create: (user, restaurant) =>
        restaurant.owner?.toString() === user?.ownerId,
      update: (user, order) =>
        order?.restaurant?.owner?.toString() === user?.ownerId,
      delete: false,
      assignOrder: (user, order) =>
        order?.restaurant?.owner?.toString() === user?.ownerId,
    },
    users: { view: false, create: false, update: false, delete: false },
    restaurants: {
      view: (user, restaurant) =>
        restaurant?.owner?.toString() === user?.ownerId,
      create: false,
      update: (user, restaurant) =>
        restaurant?.owner?.toString() === user?.ownerId,
      delete: false,
    },
    orderItems: {
      view: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.ownerId,
      increament: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.ownerId,
      decreament: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.ownerId,
      delete: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.ownerId,
    },
    products: {
      view: (user, product) =>
        product?.restaurant?.owner?.toString() === user?.ownerId,
      create: (user, restaurant) =>
        restaurant?.owner?.toString() === user?.ownerId,
      update: (user, product) =>
        product?.restaurant?.owner?.toString() === user?.ownerId,
      delete: (user, product) =>
        product?.restaurant?.owner?.toString() === user?.ownerId,
    },
    categories: { view: true, create: false, update: false, delete: false },
    menuSections: {
      view: (user, section) =>
        section?.restaurant?.owner?.toString() === (user?.ownerId || user?.id),
      create: (user, restaurant) =>
        restaurant?.owner?.toString() === (user?.ownerId || user?.id),
      update: (user, section) =>
        section?.restaurant?.owner?.toString() === (user?.ownerId || user?.id),
      delete: (user, section) =>
        section?.restaurant?.owner?.toString() === (user?.ownerId || user?.id),
    },
  },
  ADMIN: {
    orders: {
      view: true,
      create: true,
      update: true,
      delete: true,
      assignOrder: true,
    },
    users: { view: true, create: true, update: true, delete: true },
    restaurants: { view: true, create: true, update: true, delete: true },
    orderItems: {
      view: true,
      increament: true,
      decreament: true,
      delete: true,
    },
    products: { view: true, create: true, update: true, delete: true },
    categories: { view: true, create: true, update: true, delete: true },
  },
  OWNER: {
    menuSections: {
      view: (user, section) =>
        section?.restaurant?.owner?.toString() === (user?.ownerId || user?.id),
      create: (user, restaurant) =>
        restaurant?.owner?.toString() === (user?.ownerId || user?.id),
      update: (user, section) =>
        section?.restaurant?.owner?.toString() === (user?.ownerId || user?.id),
      delete: (user, section) =>
        section?.restaurant?.owner?.toString() === (user?.ownerId || user?.id),
    },
    orders: {
      view: (user, order) =>
        order?.restaurant?.toString() === user?.restaurantId,
      create: (user, restaurant) =>
        restaurant._id?.toString() === user?.restaurantId,
      update: (user, order) =>
        order?.restaurant?.toString() === user?.restaurantId,
      delete: (user, order) =>
        order?.restaurant?.toString() === user?.restaurantId,
      assignOrder: (user, order) =>
        order?.restaurant?.toString() === user?.restaurantId,
    },
    users: { view: false, create: false, update: false, delete: false },
    restaurants: {
      view: (user, restaurant) => restaurant?.owner?.toString() === user?.id,
      create: (user) => !Boolean(user.restaurantId),
      update: (user, restaurant) => restaurant?.owner?.toString() === user?.id,
      delete: false,
    },
    orderItems: {
      view: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.id,
      increament: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.id,
      decreament: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.id,
      delete: (user, orderItem) =>
        orderItem?.order?.restaurant?.owner?.toString() === user?.id,
    },
    products: {
      view: (user, product) =>
        product?.restaurant?.owner?.toString() === user?.id,
      create: (user, restaurant) => restaurant?.owner?.toString() === user?.id,
      update: (user, product) =>
        product?.restaurant?.owner?.toString() === user?.id,
      delete: (user, product) =>
        product?.restaurant?.owner?.toString() === user?.id,
    },
    categories: { view: true, create: false, update: false, delete: false },
  },
  RIDER: {
    orders: {
      view: true,
      create: false,
      update: false,
      delete: false,
      assignOrder: false,
    },
    users: { view: false, create: false, update: false, delete: false },
    restaurants: { view: true, create: false, update: false, delete: false },
    orderItems: { view: true, create: false, update: false, delete: false },
    products: { view: true, create: false, update: false, delete: false },
    categories: { view: false, create: false, update: false, delete: false },
  },
};

export const roles = Object.keys(ROLES);

export default ROLES;
