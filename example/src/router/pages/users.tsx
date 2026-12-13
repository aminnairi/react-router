import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";

import { createPage } from "@aminnairi/react-router";
import Layout from "../../components/layout";
import { useNavigateToPage } from "..";

interface JsonPlaceholderUser {
  id: number;
  name: string;
  username: string;
  email: string;
  address: Record<string, unknown>;
  phone: string;
  website: string;
  company: Record<string, unknown>;
}

type FirstLevelUserProperty = "id" | "name" | "username" | "email" | "phone" | "website";

type FilterableUserProperty = Exclude<FirstLevelUserProperty, "id">;

const firstLevelProperties: readonly FirstLevelUserProperty[] = [
  "id",
  "name",
  "username",
  "email",
  "phone",
  "website",
];

const filterableProperties: readonly FilterableUserProperty[] = [
  "name",
  "username",
  "email",
  "phone",
  "website",
];

const fetchUsers = async (signal: AbortSignal): Promise<JsonPlaceholderUser[]> => {
  const response = await fetch("https://jsonplaceholder.typicode.com/users", { signal });
  if (!response.ok) {
    throw new Error(`Failed to fetch users (${response.status} ${response.statusText})`);
  }
  return response.json() as Promise<JsonPlaceholderUser[]>;
};

export const users = createPage({
  path: "/users",
  element: function UsersPage({ query }) {
    const [fetchedUsers, setFetchedUsers] = useState<JsonPlaceholderUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigateToUsersPage = useNavigateToPage(users);

    const handleFilterChange = (property: FilterableUserProperty) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextQuery = new URLSearchParams(query);

      if (event.target.value) {
        nextQuery.set(property, event.target.value);
      } else {
        nextQuery.delete(property);
      }

      navigateToUsersPage({ query: nextQuery, replace: true });
    };

    const filteredUsers = fetchedUsers.filter((fetchedUser) =>
      filterableProperties.every((property) => {
        const filter = query.get(property)?.toLowerCase() ?? "";
        return filter === "" || fetchedUser[property].toLowerCase().includes(filter);
      })
    );

    useEffect(() => {
      const controller = new AbortController();

      fetchUsers(controller.signal)
        .then((data) => {
          setFetchedUsers(data);
          setIsLoading(false);
        })
        .catch((fetchError: unknown) => {
          if (controller.signal.aborted) return;
          setError(fetchError instanceof Error ? fetchError.message : String(fetchError));
          setIsLoading(false);
        });

      return () => controller.abort();
    }, []);

    return (
      <Layout>
        <Stack spacing={3} alignItems="center">
          <Typography variant="h2" align="center">
            Users
          </Typography>
          {isLoading && <CircularProgress />}
          {error !== null && (
            <Alert severity="error" sx={{ alignSelf: "stretch" }}>
              {error}
            </Alert>
          )}
          {!isLoading && error === null && (
            <TableContainer component={Paper} sx={{ width: "100%", maxWidth: 1200 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    {firstLevelProperties.map((property) => (
                      <TableCell key={property}>
                        {property === "id" ? (
                          <Typography>{property}</Typography>
                        ) : (
                          <TextField
                            variant="standard"
                            label={property}
                            value={query.get(property) ?? ""}
                            onChange={handleFilterChange(property as FilterableUserProperty)}
                          />
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredUsers.map((fetchedUser) => (
                    <TableRow key={fetchedUser.id}>
                      {firstLevelProperties.map((property) => (
                        <TableCell key={property}>{String(fetchedUser[property])}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      </Layout>
    );
  },
});
