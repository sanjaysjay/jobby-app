import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {BsSearch, BsBriefcaseFill} from 'react-icons/bs'
import {FaStar} from 'react-icons/fa'
import {MdLocationOn} from 'react-icons/md'
import {Link} from 'react-router-dom'

import Header from '../Header'

import './index.css'

const employmentTypesList = [
  {
    label: 'Full Time',
    employmentTypeId: 'FULLTIME',
  },
  {
    label: 'Part Time',
    employmentTypeId: 'PARTTIME',
  },
  {
    label: 'Freelance',
    employmentTypeId: 'FREELANCE',
  },
  {
    label: 'Internship',
    employmentTypeId: 'INTERNSHIP',
  },
]

const salaryRangesList = [
  {
    salaryRangeId: '1000000',
    label: '10 LPA and above',
  },
  {
    salaryRangeId: '2000000',
    label: '20 LPA and above',
  },
  {
    salaryRangeId: '3000000',
    label: '30 LPA and above',
  },
  {
    salaryRangeId: '4000000',
    label: '40 LPA and above',
  },
]

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    profileData: {},
    jobsList: [],
    profileStatus: apiStatusConstants.initial,
    jobsStatus: apiStatusConstants.initial,
    searchInput: '',
    employmentType: [],
    salaryRange: '',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({
      profileStatus: apiStatusConstants.inProgress,
    })

    const jwtToken = Cookies.get('jwt_token')

    const url = 'https://apis.ccbp.in/profile'

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)

    if (response.ok === true) {
      const data = await response.json()

      const updatedData = {
        name: data.profile_details.name,
        profileImageUrl: data.profile_details.profile_image_url,
        shortBio: data.profile_details.short_bio,
      }

      this.setState({
        profileData: updatedData,
        profileStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({
        profileStatus: apiStatusConstants.failure,
      })
    }
  }

  getJobs = async () => {
    this.setState({
      jobsStatus: apiStatusConstants.inProgress,
    })

    const {employmentType, salaryRange, searchInput} = this.state

    const employmentTypes = employmentType.join(',')

    const jwtToken = Cookies.get('jwt_token')

    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentTypes}&minimum_package=${salaryRange}&search=${searchInput}`

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)

    if (response.ok === true) {
      const data = await response.json()

      const updatedJobs = data.jobs.map(eachJob => ({
        id: eachJob.id,
        title: eachJob.title,
        rating: eachJob.rating,
        companyLogoUrl: eachJob.company_logo_url,
        employmentType: eachJob.employment_type,
        location: eachJob.location,
        packagePerAnnum: eachJob.package_per_annum,
        jobDescription: eachJob.job_description,
      }))

      this.setState({
        jobsList: updatedJobs,
        jobsStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({
        jobsStatus: apiStatusConstants.failure,
      })
    }
  }

  onChangeSearchInput = event => {
    this.setState({
      searchInput: event.target.value,
    })
  }

  onClickSearch = () => {
    this.getJobs()
  }

  onChangeEmploymentType = event => {
    const {employmentType} = this.state

    if (employmentType.includes(event.target.id)) {
      const filteredData = employmentType.filter(
        eachItem => eachItem !== event.target.id,
      )

      this.setState(
        {
          employmentType: filteredData,
        },
        this.getJobs,
      )
    } else {
      this.setState(
        prevState => ({
          employmentType: [...prevState.employmentType, event.target.id],
        }),
        this.getJobs,
      )
    }
  }

  onChangeSalaryRange = event => {
    this.setState(
      {
        salaryRange: event.target.id,
      },
      this.getJobs,
    )
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderProfileSuccess = () => {
    const {profileData} = this.state

    return (
      <div className="profile-card">
        <img
          src={profileData.profileImageUrl}
          alt="profile"
          className="profile-image"
        />

        <h1 className="profile-name">{profileData.name}</h1>

        <p className="profile-bio">{profileData.shortBio}</p>
      </div>
    )
  }

  renderProfileFailure = () => (
    <div>
      <button type="button" onClick={this.getProfile}>
        Retry
      </button>
    </div>
  )

  renderProfileSection = () => {
    const {profileStatus} = this.state

    switch (profileStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoader()

      case apiStatusConstants.success:
        return this.renderProfileSuccess()

      case apiStatusConstants.failure:
        return this.renderProfileFailure()

      default:
        return null
    }
  }

  renderJobsSuccess = () => {
    const {jobsList} = this.state

    if (jobsList.length === 0) {
      return (
        <div className="no-jobs-container">
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
            className="no-jobs-image"
          />

          <h1>No Jobs Found</h1>

          <p>We could not find any jobs. Try other filters.</p>
        </div>
      )
    }

    return (
      <ul className="jobs-list">
        {jobsList.map(eachJob => (
          <Link
            to={`/jobs/${eachJob.id}`}
            className="job-link"
            key={eachJob.id}
          >
            <li className="job-card">
              <div className="company-container">
                <img
                  src={eachJob.companyLogoUrl}
                  alt="company logo"
                  className="company-logo"
                />

                <div>
                  <h1 className="job-title">{eachJob.title}</h1>

                  <div className="rating-container">
                    <FaStar className="star-icon" />

                    <p>{eachJob.rating}</p>
                  </div>
                </div>
              </div>

              <div className="location-package-container">
                <div className="location-employment-container">
                  <div className="icon-text-container">
                    <MdLocationOn />

                    <p>{eachJob.location}</p>
                  </div>

                  <div className="icon-text-container">
                    <BsBriefcaseFill />

                    <p>{eachJob.employmentType}</p>
                  </div>
                </div>

                <p>{eachJob.packagePerAnnum}</p>
              </div>

              <hr className="line" />

              <h1 className="description-heading">Description</h1>

              <p className="description-text">{eachJob.jobDescription}</p>
            </li>
          </Link>
        ))}
      </ul>
    )
  }

  renderJobsFailure = () => (
    <div className="failure-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="failure-image"
      />

      <h1>Oops! Something Went Wrong</h1>

      <p>We cannot seem to find the page you are looking for.</p>

      <button type="button" onClick={this.getJobs}>
        Retry
      </button>
    </div>
  )

  renderJobsSection = () => {
    const {jobsStatus} = this.state

    switch (jobsStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoader()

      case apiStatusConstants.success:
        return this.renderJobsSuccess()

      case apiStatusConstants.failure:
        return this.renderJobsFailure()

      default:
        return null
    }
  }

  render() {
    return (
      <>
        <Header />

        <div className="jobs-container">
          <div className="filters-container">
            {this.renderProfileSection()}

            <hr className="line" />

            <h1 className="filter-heading">Type of Employment</h1>

            <ul className="filters-list">
              {employmentTypesList.map(eachItem => (
                <li key={eachItem.employmentTypeId}>
                  <input
                    type="checkbox"
                    id={eachItem.employmentTypeId}
                    onChange={this.onChangeEmploymentType}
                  />

                  <label htmlFor={eachItem.employmentTypeId}>
                    {eachItem.label}
                  </label>
                </li>
              ))}
            </ul>

            <hr className="line" />

            <h1 className="filter-heading">Salary Range</h1>

            <ul className="filters-list">
              {salaryRangesList.map(eachItem => (
                <li key={eachItem.salaryRangeId}>
                  <input
                    type="radio"
                    name="salary"
                    id={eachItem.salaryRangeId}
                    onChange={this.onChangeSalaryRange}
                  />

                  <label htmlFor={eachItem.salaryRangeId}>
                    {eachItem.label}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="jobs-content">
            <div className="search-container">
              <input
                type="search"
                className="search-input"
                placeholder="Search"
                onChange={this.onChangeSearchInput}
              />

              <button
                type="button"
                data-testid="searchButton"
                className="search-button"
                onClick={this.onClickSearch}
              >
                <BsSearch />
              </button>
            </div>

            {this.renderJobsSection()}
          </div>
        </div>
      </>
    )
  }
}

export default Jobs
