
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import toast from "react-hot-toast";
import api from "../config/api";

const AppContext = createContext(null);

const ROOT_BREADCRUMB = [
  { id: null, name: "My Drive" },
];

const getErrMsg = (err, fallback) => {
  return err.response?.data?.error || fallback;
};

export const AppProvider = ({ children }) => {

  // Authentication State
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Drive State
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [breadcrumbs, setBreadcrumbs] = useState(ROOT_BREADCRUMB);
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [isDriveLoading, setIsDriveLoading] = useState(false);

  // Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name_asc");

  // Refresh User
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/api/auth/me");

      setUser(data.user);
      return data.user;

    } catch (error) {
      setUser(null);
      return null;
    }
  }, []);

  // Check Authentication
  useEffect(() => {
    refreshUser().finally(() => {
      setIsLoading(false);
    });
  }, [refreshUser]);

  // Authentication Helper
  const authAction = async (
    requestFn,
    successMsg,
    errorFallback
  ) => {
    try {
      const { data } = await requestFn();

      setUser(data.user);

      if (successMsg) {
        toast.success(successMsg);
      }

      return true;

    } catch (error) {
      toast.error(getErrMsg(error, errorFallback));
      return false;
    }
  };

  // Login
  const login = (email, password) => {
    return authAction(
      () =>
        api.post("/api/auth/login", {
          email,
          password,
        }),
      "Welcome back!",
      "Login failed"
    );
  };

  // Register
  const register = (name, email, password) => {
    return authAction(
      () =>
        api.post("/api/auth/register", {
          name,
          email,
          password,
        }),
      "Account created successfully!",
      "Registration failed"
    );
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/api/auth/logout");

      setUser(null);
      setFiles([]);
      setFolders([]);
      setCurrentFolderId(null);
      setBreadcrumbs(ROOT_BREADCRUMB);

      toast.success("Logged out");

    } catch (error) {
      toast.error("Logout error");
    }
  };

  // Fetch Drive Content
  const fetchDriveContent = useCallback(async () => {
    try {
      setIsDriveLoading(true);

      const { data } = await api.get("/api/drive", {
        params: {
          folderId: currentFolderId,
          search: searchQuery,
          sortBy,
        },
      });

      setFolders(data.folders || []);
      setFiles(data.files || []);

    } catch (error) {
      toast.error(
        getErrMsg(error, "Failed to load drive")
      );

    } finally {
      setIsDriveLoading(false);
    }
  }, [currentFolderId, searchQuery, sortBy]);

  // Context Values
  const value = {
    user,
    setUser,
    login,
    register,
    logout,
    isLoading,
    isAuthenticated: !!user,

    // Upload
    isUploading,
    setIsUploading,
    uploadProgress,
    setUploadProgress,

    // Drive
    currentFolderId,
    setCurrentFolderId,
    breadcrumbs,
    setBreadcrumbs,
    folders,
    setFolders,
    files,
    setFiles,
    isDriveLoading,
    fetchDriveContent,

    // Filter
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
