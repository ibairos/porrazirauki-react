import {QueryCache, QueryClient} from "@tanstack/react-query";
import UnauthorizedError from "api/errors/UnauthorizedError";


// Only these reach a boundary: the <UnauthorizedContainer> of each route. The
// rest are explained in the page itself.
const throwOnError = (error: Error): boolean => error instanceof UnauthorizedError;

export const createQueryClient = (): QueryClient => new QueryClient({
    queryCache: new QueryCache({onError: error => console.log(error)}),
    defaultOptions: {
        queries: {
            // Without a connection, fail and say so. By default it would wait
            // for it in silence, and a save could go out much later by itself.
            networkMode: "always",
            // Off by default with "always".
            refetchOnReconnect: true,
            refetchOnWindowFocus: false,
            staleTime: 2 * 60 * 1000,
            retry: false,
            throwOnError
        },
        mutations: {
            networkMode: "always",
            retry: false,
            throwOnError
        }
    }
});
