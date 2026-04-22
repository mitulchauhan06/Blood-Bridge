// import { createAsyncThunk } from "@reduxjs/toolkit";
// import API from "../../../services/API";


// export const userLogin = createAsyncThunk(
//   "auth/login",
//   async ({ role, email, password }, { rejectWithValue }) => {
//     try {
//       const { data } = await API.post("/auth/login", {
//         role,
//         email,
//         password,
//       });

//       if (data.success) {
//         localStorage.setItem("token", data.token);
//       }

//       return data;
//     } catch (error) {
//       return rejectWithValue(
//         error.response?.data?.message || error.message
//       );
//     }
//   }
// );


// //register

// export const userRegister =createAsyncThunk(
//     'auth/register',
    
//     async({
//         fullName,
//         role,
//         email,
//         password,
//         phone,
//         organizationName,
//         address,
//         hospitalName,
//         website
//     },{rejectWithValue})=>{
//         try{
//   const { data } = await API.post("/auth/register", {
//     fullName,
//     role,
//     email,
//     password,
//     phone,
//     organizationName,
//     address,
//     hospitalName,
//     website,
//   });
//   if(data?.success) {
//     alert('user registered successfully');
    
//     window.location.replace('/login')
//   }
//         }catch(error){
//             console.log(error);
//             if (error.response && error.response.data.message) {
//               return rejectWithValue(error.response.data.message);
//             } else {
//               return rejectWithValue(error.response.data.message);
//             }
//         }
//     }
// );
// // current user
//     export const getCurrentUser = createAsyncThunk(
//   "auth/getCurrentUser",
//   async ({ rejectWithValue }) => {
//     try {
//       const res = await API.get("/auth/current-user");
//       if (res.data) {
//         return res?.data;
//       }
//     } catch (error) {
//       console.log(error);
//       if (error.response && error.response.data.message) {
//         return rejectWithValue(error.message);
//       } else {
//         return rejectWithValue(error.message);
//       }
//     }
//   }
// )



// src/redux/features/auth/authActions.js
import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../../services/API";

// LOGIN
export const userLogin = createAsyncThunk(
  "auth/login",
  async ({ role, email, password }, { rejectWithValue }) => {
    try {
      const { data } = await API.post("/auth/login", {
        role,
        email,
        password,
      });

      // Return whole response data so slice can read token/role/user
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// REGISTER
export const userRegister = createAsyncThunk(
  "auth/register",
  async (
    {
      fullName,
      role,
      email,
      password,
      phone,
      organizationName,
      address,
      hospitalName,
      website,
    },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await API.post("/auth/register", {
        fullName,
        role,
        email,
        password,
        phone,
        organizationName,
        address,
        hospitalName,
        website,
      });

      // Return data so the slice can save token/role and redirect
      return data;
    } catch (error) {
      console.log(error);
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

// GET CURRENT USER
export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      // Your backend exposes /auth/me (not /auth/current-user)
      const { data } = await API.get("/auth/me");
      return data; // expects { success:true, user: {...} }
    } catch (error) {
      console.log(error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);
