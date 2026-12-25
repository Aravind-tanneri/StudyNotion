import React, { useEffect, useState, useMemo } from "react"
import { useParams } from "react-router-dom"
import { useSelector } from "react-redux"

// API & Service Imports
import { apiConnector } from "../services/apiconnector"
import { categories } from "../services/apis"
import { getCategoryPageDetails } from "../services/operations/pageAndComponentData"
import { getUserEnrolledCourses } from "../services/operations/profileAPI"

// Component Imports
import CourseSlider from "../components/core/Catalog/CourseSlider"
import CourseCard from "../components/core/Catalog/CourseCard"
import { ACCOUNT_TYPE } from "../utils/constants"

const Catalog = () => {
  const { catalogName } = useParams()
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)
  
  const [catalogPageData, setCatalogPageData] = useState(null)
  const [categoryId, setCategoryId] = useState("")
  const [activeTab, setActiveTab] = useState(1) // 1=Most Popular, 2=New, 3=Trending
  const [purchasedIds, setPurchasedIds] = useState(new Set())

  // 0. Fetch enrolled courses so purchased ones show "Open Course" instead of price
  useEffect(() => {
    if (token && user?.accountType === ACCOUNT_TYPE.STUDENT) {
      const getEnrolled = async () => {
        try {
          const enrolled = await getUserEnrolledCourses(token)
          setPurchasedIds(new Set(enrolled.map((c) => c._id)))
        } catch (error) {
          console.error("Could not fetch enrolled courses:", error)
        }
      }
      getEnrolled()
    }
  }, [token, user?.accountType])

  // 1. Fetch all categories to find the ID that matches our URL slug
  useEffect(() => {
    const getCategories = async () => {
      try {
        const res = await apiConnector("GET", categories.CATEGORIES_API)
        
        // Filter categories to find the exact match from our URL
        const category_id = res?.data?.data?.filter(
          (ct) => ct.name.split(" ").join("-").toLowerCase() === catalogName
        )[0]._id
        
        setCategoryId(category_id)
      } catch (error) {
        console.error("Could not fetch categories:", error)
      }
    }
    getCategories()
  }, [catalogName])

  // 2. Fetch the actual course data once we have the correct category ID
  useEffect(() => {
    if (categoryId) {
      const getCategoryDetails = async () => {
        try {
          const res = await getCategoryPageDetails(categoryId)
          setCatalogPageData(res)
        } catch (error) {
          console.error("Could not fetch category details:", error)
        }
      }
      getCategoryDetails()
    }
  }, [categoryId])

  // 3. Update tab course list whenever data/tab changes
  // NOTE: Tag model stores courses under the 'course' field (not 'courses')
  const tabCourses = useMemo(() => {
    const courses = catalogPageData?.data?.selectedCategory?.course || []
    let sorted = [...courses]

    if (activeTab === 1) {
      // Most popular: by enrollments desc
      sorted.sort(
        (a, b) =>
          (b?.studentsEnrolled?.length || 0) - (a?.studentsEnrolled?.length || 0)
      )
    } else if (activeTab === 2) {
      // New: by createdAt desc
      sorted.sort(
        (a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0)
      )
    } else if (activeTab === 3) {
      // Trending: by rating count desc (fallback to enrollments)
      sorted.sort((a, b) => {
        const ar = a?.ratingAndReviews?.length || 0
        const br = b?.ratingAndReviews?.length || 0
        if (br !== ar) return br - ar
        return (b?.studentsEnrolled?.length || 0) - (a?.studentsEnrolled?.length || 0)
      })
    }

    return sorted
  }, [catalogPageData, activeTab])

  // Loading State
  if (!catalogPageData) {
    return (
      <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center bg-richblack-900">
        <div className="spinner"></div>
      </div>
    )
  }

  // Gather reviews from all courses in the selected category
  const categoryReviews = (catalogPageData?.data?.selectedCategory?.course || [])
    .flatMap(c => (c.ratingAndReviews || []).map(r => ({ ...r, courseName: c.courseName })))
    .filter(r => r?.review)
    .slice(0, 6)

  const courseCount = catalogPageData?.data?.selectedCategory?.course?.length || 0

  return (
    <div className="box-content bg-richblack-900 text-white pb-20">
        
        {/* Hero Section */}
        <div className="bg-richblack-800 px-4 py-10 lg:py-16">
            <div className="mx-auto flex min-h-[260px] max-w-maxContent flex-col justify-center gap-4 lg:flex-row lg:justify-between lg:items-center w-11/12">
                
                {/* Left Details */}
                <div className="flex flex-col gap-4 lg:w-2/3">
                    <p className="text-sm text-richblack-300">
                        Home / Catalog / <span className="text-yellow-50 capitalize">{catalogPageData?.data?.selectedCategory?.name}</span>
                    </p>
                    <h1 className="text-3xl font-semibold text-richblack-5 capitalize">
                        {catalogPageData?.data?.selectedCategory?.name}
                    </h1>
                    <p className="max-w-[870px] text-richblack-200">
                        {catalogPageData?.data?.selectedCategory?.description}
                    </p>
                    {/* Tags / Badges */}
                    <div className="flex flex-wrap gap-2 mt-1">
                        <span className="bg-yellow-50 text-richblack-900 text-xs font-bold px-3 py-1 rounded-full">
                            {courseCount} {courseCount === 1 ? "Course" : "Courses"}
                        </span>
                        <span className="bg-richblack-700 text-richblack-200 text-xs font-medium px-3 py-1 rounded-full">
                            Beginner to Advanced
                        </span>
                        <span className="bg-richblack-700 text-richblack-200 text-xs font-medium px-3 py-1 rounded-full">
                            Updated 2026
                        </span>
                        <span className="bg-richblack-700 text-richblack-200 text-xs font-medium px-3 py-1 rounded-full">
                            Certificate of Completion
                        </span>
                    </div>
                </div>

                {/* Right Related Resources */}
                <div className="flex flex-col gap-2 lg:w-1/3 lg:pl-10 mt-6 lg:mt-0">
                    <h2 className="text-lg font-semibold text-richblack-5">Related resources</h2>
                    <ul className="list-disc pl-5 text-richblack-200 text-sm flex flex-col gap-2">
                        <li>Docs &amp; References</li>
                        <li>Cheatsheets</li>
                        <li>Articles</li>
                        <li>Community Forums</li>
                        <li>Projects</li>
                    </ul>
                </div>
            </div>
        </div>

        {/* Main Content Sections */}
        <div className="mx-auto box-content w-11/12 max-w-maxContent py-12 flex flex-col gap-16">
            
            {/* Section 1: Courses to get you started (Using Selected Category) */}
            <div className="flex flex-col gap-6">
                <h2 className="text-3xl font-semibold text-richblack-5">Courses to get you started</h2>
                <div className="flex border-b border-b-richblack-600 text-sm">
                    <p 
                        className={`px-4 py-2 cursor-pointer ${activeTab === 1 ? "border-b border-b-yellow-25 text-yellow-25" : "text-richblack-50"}`}
                        onClick={() => setActiveTab(1)}
                    >
                        Most popular
                    </p>
                    <p 
                        className={`px-4 py-2 cursor-pointer ${activeTab === 2 ? "border-b border-b-yellow-25 text-yellow-25" : "text-richblack-50"}`}
                        onClick={() => setActiveTab(2)}
                    >
                        New
                    </p>
                    <p 
                        className={`px-4 py-2 cursor-pointer ${activeTab === 3 ? "border-b border-b-yellow-25 text-yellow-25" : "text-richblack-50"}`}
                        onClick={() => setActiveTab(3)}
                    >
                        Trending
                    </p>
                </div>
                {/* Slider for Selected Category */}
                <CourseSlider Courses={tabCourses} purchasedIds={purchasedIds} />
            </div>

            {/* Section 2: Top courses in [Different Category] */}
            <div className="flex flex-col gap-6">
                <h2 className="text-3xl font-semibold text-richblack-5">
                    Top courses in {catalogPageData?.data?.differentCategory?.name || "Other Categories"}
                </h2>
                {/* Tag model uses 'course' field (not 'courses') */}
                <CourseSlider Courses={catalogPageData?.data?.differentCategory?.course} purchasedIds={purchasedIds} />
            </div>

            {/* Section 3: Frequently Bought Together (Using Most Selling Courses in a GRID) */}
            <div className="flex flex-col gap-6">
                <h2 className="text-3xl font-semibold text-richblack-5">Frequently Bought Together</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {catalogPageData?.data?.mostSellingCourses?.slice(0, 4).map((course, index) => (
                        <CourseCard course={course} key={index} Height={"h-[300px]"} purchased={purchasedIds.has(course._id)} />
                    ))}
                </div>
            </div>

            {/* Section 4: Student Reviews */}
            {categoryReviews.length > 0 && (
                <div className="flex flex-col gap-6">
                    <h2 className="text-3xl font-semibold text-richblack-5">Student Reviews</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categoryReviews.map((review, index) => (
                            <div key={index} className="flex flex-col gap-3 rounded-xl bg-richblack-800 p-5 border border-richblack-700">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={review?.user?.image || `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(review?.user?.name || "User")}`}
                                        alt={review?.user?.name || "Student"}
                                        className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-richblack-5 truncate">{review?.user?.name || "Anonymous"}</p>
                                        <p className="text-xs text-richblack-300 truncate">{review?.courseName}</p>
                                    </div>
                                    <div className="flex items-center gap-0.5 text-yellow-50 text-sm flex-shrink-0">
                                        {"★".repeat(Math.round(review?.rating || 0))}
                                        <span className="text-richblack-600">{"★".repeat(5 - Math.round(review?.rating || 0))}</span>
                                    </div>
                                </div>
                                <p className="text-sm text-richblack-200 leading-relaxed">"{review?.review}"</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    </div>
  )
}

export default Catalog
