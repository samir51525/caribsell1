import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

const LoginForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showSwitchToLogin, setShowSwitchToLogin] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setError('');

    try {
      if (isLogin) {
        // Login
        await signInWithEmailAndPassword(auth, data.email, data.password);
        navigate('/dashboard');
      } else {
        // Register
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        
        // Create user profile in Firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          fullName: data.fullName,
          businessName: data.businessName,
          email: data.email,
          phone: data.phone,
          userType: 'business_owner',
          createdAt: new Date(),
        });

        // Link any existing ads to this user
        try {
          const adsQuery = query(
            collection(db, 'ads'),
            where('userEmail', '==', data.email)
          );
          const adsSnapshot = await getDocs(adsQuery);
          
          const updatePromises = adsSnapshot.docs.map(doc => 
            updateDoc(doc.ref, { userId: userCredential.user.uid })
          );
          
          if (updatePromises.length > 0) {
            await Promise.all(updatePromises);
            console.log(`Linked ${updatePromises.length} ads to user ${userCredential.user.uid}`);
          }
        } catch (linkError) {
          console.error('Error linking ads to user:', linkError);
          // Don't block registration if linking fails
        }

        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Auth error:', error);
      
      // Handle specific Firebase auth errors with user-friendly messages
      switch (error.code) {
        case 'auth/email-already-in-use':
          setError('This email is already registered. Please sign in instead or use a different email address.');
          setShowSwitchToLogin(true);
          break;
        case 'auth/user-not-found':
          setError('No account found with this email. Please check your email or create a new account.');
          break;
        case 'auth/wrong-password':
          setError('Incorrect password. Please try again.');
          break;
        case 'auth/weak-password':
          setError('Password should be at least 6 characters long.');
          break;
        case 'auth/invalid-email':
          setError('Please enter a valid email address.');
          break;
        case 'auth/too-many-requests':
          setError('Too many failed attempts. Please try again later.');
          break;
        default:
          setError('An error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

     return (
     <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">
       <div className="max-w-md w-full space-y-8">
         <div className="text-center">
           <div className="mx-auto h-28 w-28 mb-6">
             <img 
               src="/crb.png" 
               alt="CRB Logo" 
               className="h-full w-full object-contain drop-shadow-2xl"
             />
           </div>
           <h2 className="text-4xl font-bold text-gray-900 mb-3">
             {isLogin ? 'Sign In to Your Account' : 'Create Business Account'}
           </h2>
           <p className="mt-2 text-lg text-orange-600">
             {isLogin 
               ? 'Access your dashboard to manage your ads' 
               : 'Register as a Business Owner to submit ads'
             }
           </p>
         </div>

                          <div className="bg-white rounded-2xl shadow-2xl border border-orange-200 p-8">
           <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
             {!isLogin && (
               <>
                 <div>
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                   <div className="relative">
                     <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-500" size={16} />
                     <input
                       type="text"
                       {...register('fullName', { required: 'Full name is required' })}
                       className="w-full px-4 py-3 pl-10 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                       placeholder="Enter your full name"
                     />
                   </div>
                   {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>}
                 </div>

                                 <div>
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Business Name *</label>
                   <input
                     type="text"
                     {...register('businessName', { required: 'Business name is required' })}
                     className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                     placeholder="Enter your business name"
                   />
                   {errors.businessName && <p className="text-red-500 text-sm mt-1">{errors.businessName.message}</p>}
                 </div>

                 <div>
                   <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                   <input
                     type="tel"
                     {...register('phone', { required: 'Phone number is required' })}
                     className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                     placeholder="Enter your phone number"
                   />
                   {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
                 </div>
              </>
            )}

                         <div>
               <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
               <div className="relative">
                 <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-500" size={16} />
                 <input
                   type="email"
                   {...register('email', { 
                     required: 'Email is required',
                     pattern: {
                       value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                       message: 'Invalid email address'
                     }
                   })}
                   className="w-full px-4 py-3 pl-10 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                   placeholder="Enter your email address"
                 />
               </div>
               {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
             </div>

             <div>
               <label className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
               <div className="relative">
                 <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-500" size={16} />
                 <input
                   type={showPassword ? 'text' : 'password'}
                   {...register('password', { 
                     required: 'Password is required',
                     minLength: {
                       value: 6,
                       message: 'Password must be at least 6 characters'
                     }
                   })}
                   className="w-full px-4 py-3 pl-10 pr-10 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300"
                   placeholder="Enter your password"
                 />
                 <button
                   type="button"
                   onClick={() => setShowPassword(!showPassword)}
                   className="absolute right-3 top-1/2 transform -translate-y-1/2 text-orange-500 hover:text-orange-600"
                 >
                   {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                 </button>
               </div>
               {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
             </div>

                         {error && (
               <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                 <p className="text-red-600 text-sm">{error}</p>
                 {showSwitchToLogin && !isLogin && (
                   <button
                     type="button"
                     onClick={() => {
                       setIsLogin(true);
                       setError('');
                       setShowSwitchToLogin(false);
                       reset();
                     }}
                     className="mt-2 text-orange-600 hover:text-orange-700 text-sm font-medium underline"
                   >
                     Switch to Sign In
                   </button>
                 )}
               </div>
             )}

             <button
               type="submit"
               disabled={isSubmitting}
               className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
             >
               {isSubmitting ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
             </button>
          </form>

                     <div className="mt-6 text-center">
             <button
               type="button"
               onClick={() => {
                 setIsLogin(!isLogin);
                 setError('');
                 setShowSwitchToLogin(false);
                 reset();
               }}
               className="text-orange-600 hover:text-orange-700 text-sm font-medium hover:underline transition-all duration-300"
             >
               {isLogin 
                 ? "Don't have an account? Create one" 
                 : "Already have an account? Sign in"
               }
             </button>
           </div>


         </div>

         <div className="text-center">
           <Link to="/" className="text-orange-600 hover:text-orange-700 text-sm hover:underline transition-all duration-300">
             ← Back to Ad Registration
           </Link>
         </div>
      </div>
    </div>
  );
};

export default LoginForm; 