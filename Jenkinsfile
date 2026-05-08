// Jenkins Declarative Pipeline — Playwright TypeScript Framework
//
// Requirements:
//   - Jenkins with NodeJS plugin (configure "Node 20" in Global Tool Config)
//   - Allure Jenkins Plugin (for report publishing)
//   - Credentials: REQRES_API_KEY (Secret Text), GH_PAT (Secret Text)
//
// Supports:
//   - Branch builds (push to main/master)
//   - Nightly regression (via Jenkins cron)
//   - Parameterised manual runs

pipeline {
    agent { label 'linux' }  // or 'any' if no label is configured

    // Nightly regression at 02:00 UTC on weekdays
    triggers {
        cron('H 2 * * 1-5')
    }

    parameters {
        choice(name: 'BROWSER', choices: ['chromium', 'firefox', 'webkit', 'all'],
               description: 'Browser to run UI tests on')
        string(name: 'GREP', defaultValue: '',
               description: 'Test filter tag (e.g. @smoke, @regression, @api)')
        choice(name: 'ENVIRONMENT', choices: ['staging', 'dev', 'prod'],
               description: 'Target environment')
    }

    environment {
        BASE_URL     = 'https://www.saucedemo.com'
        API_BASE_URL = 'https://reqres.in'
        ENV          = "${params.ENVIRONMENT}"
        CI           = 'true'
        // Credentials injected from Jenkins credentials store
        REQRES_API_KEY = credentials('REQRES_API_KEY')
        GH_PAT         = credentials('GH_PAT')
    }

    tools {
        nodejs 'Node 20'   // must match the name in Jenkins Global Tool Config
    }

    stages {
        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Install Browsers') {
            parallel {
                stage('chromium') {
                    when { anyOf { expression { params.BROWSER == 'chromium' }; expression { params.BROWSER == 'all' } } }
                    steps { sh 'npx playwright install --with-deps chromium' }
                }
                stage('firefox') {
                    when { anyOf { expression { params.BROWSER == 'firefox' }; expression { params.BROWSER == 'all' } } }
                    steps { sh 'npx playwright install --with-deps firefox' }
                }
                stage('webkit') {
                    when { anyOf { expression { params.BROWSER == 'webkit' }; expression { params.BROWSER == 'all' } } }
                    steps { sh 'npx playwright install --with-deps webkit' }
                }
            }
        }

        stage('API Tests') {
            steps {
                script {
                    def grepFlag = params.GREP ? "--grep \"${params.GREP}\"" : ''
                    sh "npx playwright test --project=api ${grepFlag}"
                }
            }
            post {
                always {
                    junit 'test-results/results.xml'
                }
            }
        }

        stage('UI Tests') {
            parallel {
                stage('chromium') {
                    when { anyOf { expression { params.BROWSER == 'chromium' }; expression { params.BROWSER == 'all' } } }
                    steps {
                        script {
                            def grepFlag = params.GREP ? "--grep \"${params.GREP}\"" : '--grep "@smoke"'
                            sh "npx playwright test --project=chromium ${grepFlag}"
                        }
                    }
                    post { always { junit 'test-results/results.xml' } }
                }
                stage('firefox') {
                    when { anyOf { expression { params.BROWSER == 'firefox' }; expression { params.BROWSER == 'all' } } }
                    steps {
                        script {
                            def grepFlag = params.GREP ? "--grep \"${params.GREP}\"" : '--grep "@smoke"'
                            sh "npx playwright test --project=firefox ${grepFlag}"
                        }
                    }
                    post { always { junit 'test-results/results.xml' } }
                }
                stage('webkit') {
                    when { anyOf { expression { params.BROWSER == 'webkit' }; expression { params.BROWSER == 'all' } } }
                    steps {
                        script {
                            def grepFlag = params.GREP ? "--grep \"${params.GREP}\"" : '--grep "@smoke"'
                            sh "npx playwright test --project=webkit ${grepFlag}"
                        }
                    }
                    post { always { junit 'test-results/results.xml' } }
                }
            }
        }

        stage('Allure Report') {
            steps {
                sh 'npm run allure:generate'
            }
            post {
                always {
                    allure([
                        includeProperties: false,
                        jdk              : '',
                        properties       : [],
                        reportBuildPolicy: 'ALWAYS',
                        results          : [[path: 'allure-results']],
                    ])
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'playwright-report/**,test-results/**', allowEmptyArchive: true
        }
        failure {
            echo "Build FAILED — check Allure report and artifacts."
        }
        success {
            echo "All tests PASSED."
        }
    }
}
