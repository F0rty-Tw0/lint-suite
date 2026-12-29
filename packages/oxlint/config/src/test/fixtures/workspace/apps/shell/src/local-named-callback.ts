export const logAll = (ids: string[]): void => {
  ids.forEach((id) => {
    console.log(id);
    console.log(id.length);
  });
};
