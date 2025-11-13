import Elysia from "elysia";

export const ErrorHandler = new Elysia().onError(
  { as: "global" },
  ({ error, code, path, query, request, headers }) => {
    if (code === "UNKNOWN") {
      console.error(
        error,
        {
          "user-agent": headers["user-agent"],
          method: request.method,
          path,
          query,
        },
        "Unhandled error",
      );
      return "INTERNAL_SERVER_ERROR";
    }
  },
);
