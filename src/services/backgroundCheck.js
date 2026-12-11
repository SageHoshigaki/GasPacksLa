const unavailable = async () => {
  throw new Error('Identity verification is unavailable until a secure server integration is configured.');
};

export const useBackgroundCheck = () => ({
  startCheck: unavailable,
  checkStatus: unavailable,
  cancelCheck: unavailable,
});
