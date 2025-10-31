import React, { useState, useEffect } from "react";
import { FaEye, FaEyeSlash, FaGoogle, FaFacebook, FaCheck, FaTimes, FaPhone, FaEnvelope, FaUser, FaLock, FaSignOutAlt, FaUserCircle, FaHome, FaShoppingCart } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Login = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Forgot Password states
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isResetCodeSent, setIsResetCodeSent] = useState(false);
  const [isPasswordReset, setIsPasswordReset] = useState(false);
  
  // Verification states
  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [countdown, setCountdown] = useState(0);
  
  // Validation states
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [passwordStrength, setPasswordStrength] = useState("");
  const [emailStatus, setEmailStatus] = useState("");
  
  const navigate = useNavigate();

  // Load users and remembered credentials
  useEffect(() => {
    const savedUsers = localStorage.getItem('registeredUsers');
    if (savedUsers) {
      try {
        const parsedUsers = JSON.parse(savedUsers);
      } catch (error) {
        console.error("Error parsing users:", error);
      }
    }
    
    // Load remembered credentials
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    const rememberedPassword = localStorage.getItem('rememberedPassword');
    if (rememberedEmail) {
      setFormData(prev => ({ ...prev, email: rememberedEmail }));
      setRememberMe(true);
    }
    if (rememberedPassword && rememberedEmail) {
      setFormData(prev => ({ ...prev, password: rememberedPassword }));
    }
  }, []);

  // Email availability check
  useEffect(() => {
    if (!isLogin && formData.email) {
      checkEmailAvailability(formData.email);
    } else {
      setEmailStatus("");
    }
  }, [formData.email, isLogin]);

  const checkEmailAvailability = (email) => {
    if (!validateEmail(email)) {
      setEmailStatus("invalid");
      return;
    }

    setEmailStatus("checking");
    
    setTimeout(() => {
      const savedUsers = localStorage.getItem('registeredUsers');
      const users = savedUsers ? JSON.parse(savedUsers) : [];
      const emailExists = users.find(user => 
        user.email.toLowerCase() === email.toLowerCase()
      );
      
      if (emailExists) {
        setEmailStatus("taken");
      } else {
        setEmailStatus("available");
      }
    }, 500);
  };

  // Password strength checker
  const checkPasswordStrength = (password) => {
    if (password.length === 0) return "";
    if (password.length < 6) return "Weak";
    
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    const strengthCount = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(Boolean).length;
    
    if (strengthCount === 4) return "Very Strong";
    if (strengthCount === 3) return "Strong";
    if (strengthCount === 2) return "Medium";
    return "Weak";
  };

  // Phone verification
  const sendVerificationCode = () => {
    if (!formData.phone) {
      setErrors({...errors, phone: "Please enter phone number first"});
      return;
    }

    const savedUsers = localStorage.getItem('registeredUsers');
    const users = savedUsers ? JSON.parse(savedUsers) : [];
    const phoneExists = users.find(user => user.phone === formData.phone);
    if (phoneExists) {
      setErrors({...errors, phone: "Phone number already registered"});
      return;
    }

    // Simulate sending code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    alert(`Verification code sent to ${formData.phone}: ${code} (This is a demo)`);
    
    setIsCodeSent(true);
    setCountdown(60);
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const verifyCode = () => {
    if (verificationCode.length !== 6) {
      setErrors({...errors, code: "Code must be 6 digits"});
      return;
    }
    
    setIsVerified(true);
    setErrors({...errors, code: ""});
    setMessage("Phone number verified successfully!");
  };

  // Forgot Password functionality
  const handleForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const sendResetCode = () => {
    if (!forgotEmail) {
      setErrors({...errors, forgotEmail: "Please enter your email address"});
      return;
    }

    if (!validateEmail(forgotEmail)) {
      setErrors({...errors, forgotEmail: "Please enter a valid email"});
      return;
    }

    const savedUsers = localStorage.getItem('registeredUsers');
    const users = savedUsers ? JSON.parse(savedUsers) : [];
    const userExists = users.find(user => user.email === forgotEmail);
    if (!userExists) {
      setErrors({...errors, forgotEmail: "Email not registered"});
      return;
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    alert(`Password reset code sent to ${forgotEmail}: ${code} (This is a demo)`);
    
    setIsResetCodeSent(true);
    setErrors({});
  };

  const resetPassword = () => {
    const newErrors = {};

    if (!resetCode) {
      newErrors.resetCode = "Reset code is required";
    } else if (resetCode.length !== 6) {
      newErrors.resetCode = "Code must be 6 digits";
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required";
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
    }

    if (!confirmNewPassword) {
      newErrors.confirmNewPassword = "Please confirm your password";
    } else if (newPassword !== confirmNewPassword) {
      newErrors.confirmNewPassword = "Passwords do not match";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const savedUsers = localStorage.getItem('registeredUsers');
    const users = savedUsers ? JSON.parse(savedUsers) : [];
    const updatedUsers = users.map(user => {
      if (user.email === forgotEmail) {
        return { ...user, password: newPassword };
      }
      return user;
    });

    localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
    setIsPasswordReset(true);
    setErrors({});
    setMessage("Password reset successfully!");
    
    setTimeout(() => {
      setShowForgotPassword(false);
      setIsPasswordReset(false);
      setIsResetCodeSent(false);
      setForgotEmail("");
      setResetCode("");
      setNewPassword("");
      setConfirmNewPassword("");
    }, 2000);
  };

  // Validation functions
  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone) => {
    return /^\d{10}$/.test(phone.replace(/\D/g, ''));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Check password strength
    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!isLogin) {
      if (!formData.name.trim()) {
        newErrors.name = 'Name is required';
      }

      if (!formData.phone) {
        newErrors.phone = 'Phone number is required';
      } else if (!validatePhone(formData.phone)) {
        newErrors.phone = 'Please enter a valid 10-digit phone number';
      } else if (!isVerified) {
        newErrors.phone = 'Please verify your phone number';
      } else {
        const savedUsers = localStorage.getItem('registeredUsers');
        const users = savedUsers ? JSON.parse(savedUsers) : [];
        const phoneExists = users.find(user => user.phone === formData.phone);
        if (phoneExists) {
          newErrors.phone = "Phone number already registered";
        }
      }
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    } else if (!isLogin && emailStatus === "taken") {
      newErrors.email = "This email is already registered";
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin) {
      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setMessage("");

    if (!validateForm()) {
      return;
    }

    const savedUsers = localStorage.getItem('registeredUsers');
    const users = savedUsers ? JSON.parse(savedUsers) : [];

    // Final email check
    const finalEmailCheck = users.find(user => 
      user.email.toLowerCase() === formData.email.toLowerCase()
    );
    if (finalEmailCheck) {
      setErrors({ email: 'This email was just registered. Please try a different email.' });
      return;
    }

    const newUser = {
      id: Date.now(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));

    setErrors({});
    setMessage(`Account created successfully! Welcome, ${formData.name}`);
    
    // Auto login after registration
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    if (onLoginSuccess) {
      onLoginSuccess(newUser);
    }
    
    resetForm();
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setMessage("");

    if (!validateForm()) {
      return;
    }

    // Handle Remember Me
    if (rememberMe) {
      localStorage.setItem('rememberedEmail', formData.email);
      localStorage.setItem('rememberedPassword', formData.password);
    } else {
      localStorage.removeItem('rememberedEmail');
      localStorage.removeItem('rememberedPassword');
    }

    // Check if user exists
    const savedUsers = localStorage.getItem('registeredUsers');
    const users = savedUsers ? JSON.parse(savedUsers) : [];
    const user = users.find(u => u.email.toLowerCase() === formData.email.toLowerCase());
    
    if (!user) {
      setErrors({ email: 'Email not registered. Please create an account first.' });
      setMessage("Please sign up first to create an account.");
      return;
    }

    // Check password
    if (user.password !== formData.password) {
      setErrors({ password: 'Incorrect password' });
      setMessage("Login failed. Please check your password.");
      return;
    }

    // Successful login
    setErrors({});
    setMessage(`Welcome back, ${user.name}!`);
    
    localStorage.setItem('currentUser', JSON.stringify(user));
    if (onLoginSuccess) {
      onLoginSuccess(user);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: ''
    });
    setVerificationCode("");
    setIsCodeSent(false);
    setIsVerified(false);
    setCountdown(0);
    setErrors({});
    setPasswordStrength("");
    setEmailStatus("");
    setMessage("");
  };

  const handleGoogleAuth = () => {
    setMessage("Google authentication would be implemented here");
  };

  const handleFacebookAuth = () => {
    setMessage("Facebook authentication would be implemented here");
  };

  // Helper functions for UI
  const getPasswordStrengthColor = () => {
    switch (passwordStrength) {
      case "Very Strong": return "#27ae60";
      case "Strong": return "#2ecc71";
      case "Medium": return "#f39c12";
      case "Weak": return "#e74c3c";
      default: return "#ccc";
    }
  };

  const getEmailStatusIcon = () => {
    switch (emailStatus) {
      case "available":
        return <FaCheck color="#27ae60" />;
      case "taken":
        return <FaTimes color="#e74c3c" />;
      case "checking":
        return <div style={styles.loadingSpinner}></div>;
      case "invalid":
        return <FaTimes color="#e74c3c" />;
      default:
        return null;
    }
  };

  const getEmailStatusText = () => {
    switch (emailStatus) {
      case "available":
        return "Email is available";
      case "taken":
        return "Email already registered";
      case "checking":
        return "Checking email availability...";
      case "invalid":
        return "Invalid email format";
      default:
        return "";
    }
  };

  const getEmailStatusColor = () => {
    switch (emailStatus) {
      case "available": return "#27ae60";
      case "taken": return "#e74c3c";
      case "checking": return "#f39c12";
      case "invalid": return "#e74c3c";
      default: return "#666";
    }
  };

  // Forgot Password View
  if (showForgotPassword) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <button 
            style={styles.backButton}
            onClick={() => setShowForgotPassword(false)}
          >
            <FaArrowLeft /> Back to {isLogin ? 'Login' : 'Sign Up'}
          </button>
          <h1 style={styles.logo}>🛒 TopMart</h1>
        </div>
        <div style={styles.card}>
          <h2 style={styles.title}>Reset Password</h2>
          <p style={styles.subtitle}>Enter your email to reset password</p>
          
          <form style={styles.form}>
            {!isResetCodeSent ? (
              <>
                <div style={styles.inputGroup}>
                  <div style={styles.inputWithIcon}>
                    <FaEnvelope style={styles.inputIcon} />
                    <input
                      style={{ ...styles.input, ...(errors.forgotEmail && styles.inputError) }}
                      type="email"
                      placeholder="Enter your email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                    />
                  </div>
                  {errors.forgotEmail && <span style={styles.errorText}>{errors.forgotEmail}</span>}
                </div>
                
                <button 
                  type="button" 
                  style={styles.primaryButton}
                  onClick={sendResetCode}
                >
                  Send Reset Code
                </button>
              </>
            ) : !isPasswordReset ? (
              <>
                <div style={styles.inputGroup}>
                  <input
                    style={{ ...styles.input, ...(errors.resetCode && styles.inputError) }}
                    type="text"
                    placeholder="Enter 6-digit reset code"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                  />
                  {errors.resetCode && <span style={styles.errorText}>{errors.resetCode}</span>}
                </div>
                
                <div style={styles.inputGroup}>
                  <div style={styles.inputWithIcon}>
                    <FaLock style={styles.inputIcon} />
                    <input
                      style={{ ...styles.input, ...(errors.newPassword && styles.inputError) }}
                      type="password"
                      placeholder="New password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  {errors.newPassword && <span style={styles.errorText}>{errors.newPassword}</span>}
                </div>
                
                <div style={styles.inputGroup}>
                  <div style={styles.inputWithIcon}>
                    <FaLock style={styles.inputIcon} />
                    <input
                      style={{ ...styles.input, ...(errors.confirmNewPassword && styles.inputError) }}
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                    />
                  </div>
                  {errors.confirmNewPassword && <span style={styles.errorText}>{errors.confirmNewPassword}</span>}
                </div>
                
                <button 
                  type="button" 
                  style={styles.primaryButton}
                  onClick={resetPassword}
                >
                  Reset Password
                </button>
              </>
            ) : (
              <div style={styles.successMessage}>
                <p style={styles.successText}>Password reset successfully!</p>
                <button 
                  style={styles.primaryButton}
                  onClick={() => setShowForgotPassword(false)}
                >
                  Back to Login
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }

  // Main Auth View (Login/Signup)
  return (
    <div style={styles.container}>
   
      <div style={styles.card}>
        <h2 style={styles.title}>{isLogin ? 'Login' : 'Create Account'}</h2>
        <p style={styles.subtitle}>
          {isLogin ? 'Welcome back! Please login to your account.' : 'Sign up to get started with TopMart.'}
        </p>

        <form onSubmit={isLogin ? handleLogin : handleRegister} style={styles.form}>
          {!isLogin && (
            <div style={styles.inputGroup}>
              <div style={styles.inputWithIcon}>
                <FaUser style={styles.inputIcon} />
                <input
                  style={{ ...styles.input, ...(errors.name && styles.inputError) }}
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>
              {errors.name && <span style={styles.errorText}>{errors.name}</span>}
            </div>
          )}

          <div style={styles.inputGroup}>
            <div style={styles.inputWithIcon}>
              <FaEnvelope style={styles.inputIcon} />
              <input
                style={{ 
                  ...styles.input, 
                  ...(errors.email && styles.inputError),
                  paddingRight: !isLogin && formData.email ? "30px" : "10px"
                }}
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
              />
              {!isLogin && formData.email && (
                <span style={styles.emailStatusIcon}>
                  {getEmailStatusIcon()}
                </span>
              )}
            </div>
            {!isLogin && formData.email && emailStatus && (
              <div style={{...styles.emailStatusText, color: getEmailStatusColor()}}>
                {getEmailStatusText()}
              </div>
            )}
            {errors.email && <span style={styles.errorText}>{errors.email}</span>}
          </div>

          {!isLogin && (
            <div style={styles.inputGroup}>
              <div style={styles.inputWithIcon}>
                <FaPhone style={styles.inputIcon} />
                <input
                  style={{ 
                    ...styles.input, 
                    ...(errors.phone && styles.inputError),
                    paddingRight: isVerified ? "40px" : "10px"
                  }}
                  type="tel"
                  name="phone"
                  placeholder="Phone Number (10 digits)"
                  value={formData.phone}
                  onChange={(e) => {
                    handleChange(e);
                    setIsVerified(false);
                    setIsCodeSent(false);
                    setErrors({...errors, phone: ""});
                  }}
                  disabled={isVerified}
                />
                {isVerified && (
                  <span style={styles.verifiedIcon}>
                    <FaCheck color="#27ae60" />
                  </span>
                )}
              </div>
              {errors.phone && <span style={styles.errorText}>{errors.phone}</span>}
              
              {!isVerified && formData.phone.length === 10 && (
                <div style={styles.verificationSection}>
                  {!isCodeSent ? (
                    <button 
                      type="button" 
                      style={styles.secondaryButton}
                      onClick={sendVerificationCode}
                    >
                      Send Verification Code
                    </button>
                  ) : (
                    <div style={styles.codeInputGroup}>
                      <input
                        style={styles.codeInput}
                        type="text"
                        placeholder="Enter 6-digit code"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        maxLength={6}
                      />
                      <button 
                        type="button" 
                        style={styles.verifyCodeButton}
                        onClick={verifyCode}
                        disabled={verificationCode.length !== 6}
                      >
                        Verify
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div style={styles.inputGroup}>
            <div style={styles.inputWithIcon}>
              <FaLock style={styles.inputIcon} />
              <input
                style={{ ...styles.input, ...(errors.password && styles.inputError) }}
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
              <span style={styles.eyeIcon} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            {formData.password && !isLogin && (
              <div style={styles.passwordStrength}>
                <span style={{ color: getPasswordStrengthColor(), fontWeight: 'bold' }}>
                  {passwordStrength}
                </span>
              </div>
            )}
            {errors.password && <span style={styles.errorText}>{errors.password}</span>}
          </div>

          {!isLogin && (
            <div style={styles.inputGroup}>
              <div style={styles.inputWithIcon}>
                <FaLock style={styles.inputIcon} />
                <input
                  style={{ ...styles.input, ...(errors.confirmPassword && styles.inputError) }}
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <span style={styles.eyeIcon} onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
              </div>
              {errors.confirmPassword && <span style={styles.errorText}>{errors.confirmPassword}</span>}
            </div>
          )}

          {isLogin && (
            <div style={styles.rememberForgot}>
              <label style={styles.rememberMe}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={styles.checkbox}
                />
                Remember Me
              </label>
              <span style={styles.forgotLink} onClick={handleForgotPassword}>
                Forgot Password?
              </span>
            </div>
          )}

          {/* Message display */}
          {message && (
            <div style={{
              ...styles.message,
              color: message.includes("successful") || message.includes("Welcome") || message.includes("verified") ? "#27ae60" : "#e74c3c"
            }}>
              {message}
            </div>
          )}

          <button 
            type="submit" 
            style={{
              ...styles.primaryButton,
              ...(!isLogin && (emailStatus === "taken" || emailStatus === "checking" || !isVerified) && styles.buttonDisabled)
            }}
            disabled={!isLogin && (emailStatus === "taken" || emailStatus === "checking" || !isVerified)}
          >
            {isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div style={styles.socialAuth}>
          <button style={{ ...styles.socialButton, ...styles.google }} onClick={handleGoogleAuth}>
            <FaGoogle /> {isLogin ? 'Login with Google' : 'Sign up with Google'}
          </button>
          <button style={{ ...styles.socialButton, ...styles.facebook }} onClick={handleFacebookAuth}>
            <FaFacebook /> {isLogin ? 'Login with Facebook' : 'Sign up with Facebook'}
          </button>
        </div>

        <div style={styles.switchText}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span style={styles.switchLink} onClick={() => {
            setIsLogin(!isLogin);
            resetForm();
          }}>
            {isLogin ? 'Create an Account' : 'Login Here'}
          </span>
        </div>
      </div>
    </div>
  );
};

// Styles
const styles = {
  container: {
    minHeight: "100vh",
    padding: "15px",
    background: "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1470&q=80') no-repeat center center fixed",
    backgroundSize: "cover",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    background: "rgba(255, 255, 255, 0.95)",
    padding: "15px 20px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    margin: 0,
    color: "#333",
    fontSize: "24px",
    fontWeight: "bold",
  },
  homeButton: {
    padding: "8px 15px",
    border: "2px solid #4CAF50",
    background: "transparent",
    color: "#4CAF50",
    borderRadius: "25px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  backButton: {
    padding: "8px 15px",
    border: "2px solid #666",
    background: "transparent",
    color: "#666",
    borderRadius: "25px",
    cursor: "pointer",
    fontWeight: "600",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  card: {
    background: "rgba(255, 255, 255, 0.95)",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
    width: "100%",
    maxWidth: "400px",
    margin: "40px auto",
    backdropFilter: "blur(10px)",
  },
  title: {
    textAlign: "center",
    margin: "0 0 8px 0",
    color: "#333",
    fontSize: "24px",
    fontWeight: "600",
  },
  subtitle: {
    textAlign: "center",
    color: "#666",
    fontSize: "14px",
    margin: "0 0 25px 0",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  inputGroup: {
    marginBottom: "0",
  },
  inputWithIcon: {
    position: "relative",
  },
  inputIcon: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#666",
    fontSize: "14px",
  },
  input: {
    width: "100%",
    padding: "12px 12px 12px 35px",
    borderRadius: "6px",
    border: "1px solid #ddd",
    fontSize: "14px",
    outline: "none",
    transition: "all 0.2s ease",
    boxSizing: "border-box",
  },
  inputError: {
    borderColor: "#e74c3c",
    backgroundColor: "#fdf2f2"
  },
  errorText: {
    color: "#e74c3c",
    fontSize: "12px",
    marginTop: "4px",
    display: "block",
  },
  message: {
    textAlign: "center",
    fontSize: "13px",
    marginTop: "8px",
    fontWeight: "500",
    padding: "10px",
    borderRadius: "6px",
    backgroundColor: "#f8f9fa",
  },
  primaryButton: {
    width: "100%",
    padding: "12px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#4CAF50",
    color: "#fff",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "14px",
    transition: "all 0.2s ease",
    marginTop: "8px",
  },
  secondaryButton: {
    padding: "8px 12px",
    backgroundColor: "#2196F3",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "500",
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
    cursor: "not-allowed",
  },
  eyeIcon: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
    color: "#666",
    fontSize: "14px",
  },
  rememberForgot: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "13px",
  },
  rememberMe: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "#666",
  },
  checkbox: {
    margin: "0",
  },
  forgotLink: {
    color: "#666",
    cursor: "pointer",
    textDecoration: "none",
    fontSize: "13px",
  },
  switchText: {
    textAlign: "center",
    marginTop: "20px",
    fontSize: "14px",
    color: "#666",
  },
  switchLink: {
    color: "#4CAF50",
    cursor: "pointer",
    textDecoration: "underline",
    marginLeft: "4px",
    fontWeight: "600",
  },
  socialAuth: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "20px"
  },
  socialButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px",
    borderRadius: "6px",
    fontWeight: "500",
    fontSize: "13px",
    cursor: "pointer",
    border: "none",
    transition: "all 0.2s ease",
  },
  google: {
    backgroundColor: "#fff",
    color: "#4285F4",
    border: "1px solid #ddd",
  },
  facebook: {
    backgroundColor: "#1877f2",
    color: "#fff",
  },
  verifiedIcon: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: "14px"
  },
  emailStatusIcon: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: "12px"
  },
  emailStatusText: {
    fontSize: "11px",
    marginTop: "4px",
    textAlign: "center",
    fontWeight: "500",
  },
  loadingSpinner: {
    width: "12px",
    height: "12px",
    border: "2px solid #f3f3f3",
    borderTop: "2px solid #3498db",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  verificationSection: {
    marginTop: "8px"
  },
  codeInputGroup: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  codeInput: {
    flex: "1",
    padding: "8px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "12px",
  },
  verifyCodeButton: {
    padding: "8px 12px",
    backgroundColor: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "500",
  },
  passwordStrength: {
    fontSize: "12px",
    marginTop: "4px",
    textAlign: "center",
  },
  successMessage: {
    textAlign: "center",
    padding: "20px",
  },
  successText: {
    color: "#27ae60",
    fontSize: "16px",
    fontWeight: "600",
  },
};

export default Login;