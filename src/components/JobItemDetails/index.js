import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {FaStar, FaExternalLinkAlt} from 'react-icons/fa'
import {MdLocationOn} from 'react-icons/md'
import {BsBriefcaseFill} from 'react-icons/bs'

import Header from '../Header'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobItemDetails extends Component {
  state = {
    jobDetails: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.initial,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({
      apiStatus: apiStatusConstants.inProgress,
    })

    const jwtToken = Cookies.get('jwt_token')

    const {match} = this.props
    const {id} = match.params

    const url = `https://apis.ccbp.in/jobs/${id}`

    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }

    const response = await fetch(url, options)

    if (response.ok === true) {
      const data = await response.json()

      const updatedJobDetails = {
        id: data.job_details.id,
        title: data.job_details.title,
        rating: data.job_details.rating,
        companyLogoUrl: data.job_details.company_logo_url,
        companyWebsiteUrl: data.job_details.company_website_url,
        employmentType: data.job_details.employment_type,
        location: data.job_details.location,
        packagePerAnnum: data.job_details.package_per_annum,
        jobDescription: data.job_details.job_description,
        skills: data.job_details.skills,
        lifeAtCompany: data.job_details.life_at_company,
      }

      const updatedSimilarJobs = data.similar_jobs.map(eachJob => ({
        id: eachJob.id,
        title: eachJob.title,
        rating: eachJob.rating,
        companyLogoUrl: eachJob.company_logo_url,
        employmentType: eachJob.employment_type,
        location: eachJob.location,
        jobDescription: eachJob.job_description,
      }))

      this.setState({
        jobDetails: updatedJobDetails,
        similarJobs: updatedSimilarJobs,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({
        apiStatus: apiStatusConstants.failure,
      })
    }
  }

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderFailureView = () => (
    <div className="failure-container">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
        className="failure-image"
      />

      <h1>Oops! Something Went Wrong</h1>

      <p>We cannot seem to find the page you are looking for</p>

      <button type="button" onClick={this.getJobDetails}>
        Retry
      </button>
    </div>
  )

  renderSuccessView = () => {
    const {jobDetails, similarJobs} = this.state

    return (
      <>
        <div className="job-item-container">
          <div className="company-container">
            <img
              src={jobDetails.companyLogoUrl}
              alt="job details company logo"
              className="company-logo"
            />

            <div>
              <h1>{jobDetails.title}</h1>

              <div className="rating-container">
                <FaStar className="star-icon" />
                <p>{jobDetails.rating}</p>
              </div>
            </div>
          </div>

          <div className="location-package-container">
            <div className="location-employment-container">
              <div className="icon-text-container">
                <MdLocationOn />
                <p>{jobDetails.location}</p>
              </div>

              <div className="icon-text-container">
                <BsBriefcaseFill />
                <p>{jobDetails.employmentType}</p>
              </div>
            </div>

            <p>{jobDetails.packagePerAnnum}</p>
          </div>

          <hr />

          <div className="description-visit-container">
            <h1>Description</h1>

            <a
              href={jobDetails.companyWebsiteUrl}
              target="_blank"
              rel="noreferrer"
              className="visit-link"
            >
              Visit
              <FaExternalLinkAlt />
            </a>
          </div>

          <p>{jobDetails.jobDescription}</p>

          <h1>Skills</h1>

          <ul className="skills-list">
            {jobDetails.skills.map(eachSkill => (
              <li key={eachSkill.name}>
                <img
                  src={eachSkill.image_url}
                  alt={eachSkill.name}
                  className="skill-image"
                />

                <p>{eachSkill.name}</p>
              </li>
            ))}
          </ul>

          <h1>Life at Company</h1>

          <div className="life-at-company-container">
            <p>{jobDetails.lifeAtCompany.description}</p>

            <img
              src={jobDetails.lifeAtCompany.image_url}
              alt="life at company"
              className="life-at-company-image"
            />
          </div>
        </div>

        <h1 className="similar-jobs-heading">Similar Jobs</h1>

        <ul className="similar-jobs-list">
          {similarJobs.map(eachJob => (
            <li key={eachJob.id} className="similar-job-card">
              <div className="company-container">
                <img
                  src={eachJob.companyLogoUrl}
                  alt="similar job company logo"
                  className="company-logo"
                />

                <div>
                  <h1>{eachJob.title}</h1>

                  <div className="rating-container">
                    <FaStar className="star-icon" />

                    <p>{eachJob.rating}</p>
                  </div>
                </div>
              </div>

              <h1>Description</h1>

              <p>{eachJob.jobDescription}</p>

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
            </li>
          ))}
        </ul>
      </>
    )
  }

  renderAllViews = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoader()

      case apiStatusConstants.success:
        return this.renderSuccessView()

      case apiStatusConstants.failure:
        return this.renderFailureView()

      default:
        return null
    }
  }

  render() {
    return (
      <>
        <Header />

        <div className="job-details-bg-container">{this.renderAllViews()}</div>
      </>
    )
  }
}

export default JobItemDetails
