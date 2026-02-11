import ROLES from '../config/ROLES.js';

export const canUser = (user, action, resource, data) => {

  for (const roleName of user.roles) {
    const rolePermissions = ROLES[roleName];
    if (!rolePermissions || !rolePermissions[resource]) continue; 
    const permission = rolePermissions[resource][action];

    if (typeof permission === 'function') {
      if (permission(user, data)) {
        return true;
      }
    } else if (permission) {
      return true;
    }     
  }
  return false;               
};