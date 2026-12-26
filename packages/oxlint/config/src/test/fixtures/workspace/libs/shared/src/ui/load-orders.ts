export const loadOrders = async (): Promise<Response> => {
  return fetch('/api/orders');
};
