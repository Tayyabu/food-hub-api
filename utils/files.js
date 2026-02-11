export const buildURLFromFile = async (parentDirname, imageName) =>
  `http://localhost:3000/${parentDirname ?? ""}/${imageName}`;
export const buildUserImageURL = (user) => ({
  ...user,
  image: user.image ? buildURLFromFile("user", user.image) : null,
});
