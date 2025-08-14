const { createApp, ref, onMounted } = Vue;

const token = localStorage.getItem("naijarent-token");

const getAuthHeaders = () => {
  const token = localStorage.getItem("naijarent-token");
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };
};

createApp({
  setup() {
    const showLoginModal = ref(false);
    const showSignupModal = ref(false);
    const userRole = ref("renter"); // or "landlord"
    const currentUser = ref(null);

    

    // Signup form data
    const signupData = ref({
      full_name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      nin: "",
      proofOfOwnership: null,
    });

    // Login form data
    const loginData = ref({
      emailOrPhone: "",
      password: "",
    });

    // Load user from localStorage on page mount
    onMounted(() => {
      const storedUser = localStorage.getItem("naijarent-user");
      if (storedUser) {
        currentUser.value = JSON.parse(storedUser);
        console.log("Logged in as:", currentUser.value.full_name);
      }
    });

    // Handle signup
    const handleSignup = async () => {
      try {
        if (signupData.value.password !== signupData.value.confirmPassword) {
          alert("Passwords do not match!");
          return;
        }

        const res = await fetch("http://localhost:5000/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...signupData.value,
            userType: userRole.value,
          }),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || "Signup failed");

        localStorage.setItem("naijarent-user", JSON.stringify(result.user));
        alert("Signup successful!");
        showSignupModal.value = false;

        // Redirect based on selected role
        if (userRole.value === "landlord") {
          window.location.href = "dashboard-landlord.html";
        } else {
          window.location.href = "dashboard-renter.html";
        }
      } catch (err) {
        alert(err.message);
      }
    };

    // Handle login
    const handleLogin = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(loginData.value),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || "Login failed");

        localStorage.setItem("naijarent-user", JSON.stringify(result.user));
        localStorage.setItem("naijarent-token", result.token);
        currentUser.value = result.user;

        alert("Login successful!");
        showLoginModal.value = false;

        // Redirect based on user type
        if (result.user.user_type === "landlord") {
          window.location.href = "dashboard-landlord.html";
        } else if (result.user.user_type === "renter") {
          window.location.href = "dashboard-renter.html";
        } else {
          alert("Unknown user type.");
        }
      } catch (err) {
        alert(err.message);
      }
    };

    // Logout function
    const logout = () => {
      localStorage.removeItem("naijarent-user");
      localStorage.removeItem("naijarent-token");
      currentUser.value = null;
      alert("You’ve been logged out.");
      window.location.href = "index.html";
    };

    return {
      showLoginModal,
      showSignupModal,
      userRole,
      signupData,
      loginData,
      handleSignup,
      handleLogin,
      logout,
      currentUser,
    };
  },
}).mount("#app");



