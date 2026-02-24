export const calculateNights = (checkInDate, checkOutDate) => {
  const oneDayMs = 1000 * 60 * 60 * 24;
  return Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / oneDayMs);
};

export const isDateRangeValid = (checkInDate, checkOutDate) => {
  const now = new Date();
  const inDate = new Date(checkInDate);
  const outDate = new Date(checkOutDate);

  return inDate >= new Date(now.toDateString()) && outDate > inDate;
};
