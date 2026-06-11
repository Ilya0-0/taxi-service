import { useState } from "react";

export const useFetching = (callback) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  const fetching = async (...args) => {
    try {
      setIsLoading(true);
      setError("");
      const result = await callback(...args);
      setData(result);
      return result;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return [fetching, isLoading, error, data];
};
