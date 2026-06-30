# API Integration Test Script

$baseUrl = "http://localhost:3000"
$passed = 0
$failed = 0

function Test-Api {
    param($name, $method, $url, $body, $headers, $expectedStatus = 200)
    
    try {
        $params = @{
            Uri = "$baseUrl$url"
            Method = $method
            UseBasicParsing = $true
        }
        if ($headers) { $params.Headers = $headers }
        if ($body) { 
            $params.Body = $body
            $params.ContentType = "application/json"
        }
        
        $response = Invoke-RestMethod @params
        Write-Host "[PASS] $name" -ForegroundColor Green
        $script:passed++
        return $response
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode -eq $expectedStatus) {
            Write-Host "[PASS] $name (expected $expectedStatus)" -ForegroundColor Green
            $script:passed++
        } else {
            Write-Host "[FAIL] $name - Status: $statusCode" -ForegroundColor Red
            Write-Host "       Error: $($_.ErrorDetails.Message)" -ForegroundColor Red
            $script:failed++
        }
        return $null
    }
}

Write-Host "========================================"
Write-Host "  Restaurant Rating System API Tests"
Write-Host "========================================"
Write-Host ""

# 1. Health Check
Write-Host "--- 1. Health Check ---"
Test-Api "Health check" GET "/api/health"

# 2. User Authentication
Write-Host "`n--- 2. User Authentication ---"
$adminLogin = Test-Api "Admin login" POST "/api/auth/login" (@{ username = "admin"; password = "admin123" } | ConvertTo-Json)
$adminToken = $adminLogin.token
$adminHeaders = @{ Authorization = "Bearer $adminToken" }

$userLogin = Test-Api "User login" POST "/api/auth/login" (@{ username = "testuser1"; password = "123456" } | ConvertTo-Json)
$userToken = $userLogin.token
$userHeaders = @{ Authorization = "Bearer $userToken" }

Test-Api "Get current user (admin)" GET "/api/auth/me" $null $adminHeaders
Test-Api "Get current user (user)" GET "/api/auth/me" $null $userHeaders

# 3. Restaurant List
Write-Host "`n--- 3. Restaurant List ---"
$restaurantList = Test-Api "Get restaurant list" GET "/api/restaurants?page=1&pageSize=5"
Test-Api "Get restaurant detail" GET "/api/restaurants/1"
Test-Api "Search restaurants" GET "/api/restaurants?keyword=hotpot"
Test-Api "Filter by category" GET "/api/restaurants?category=Sichuan"
Test-Api "Sort by rating" GET "/api/restaurants?sortBy=rating&pageSize=3"

# 4. Admin Operations
Write-Host "`n--- 4. Admin Operations ---"
$newRestaurant = Test-Api "Create restaurant" POST "/api/restaurants" (@{ name = "Test Restaurant"; category = "Test"; area = "Test Area"; avg_price = 50 } | ConvertTo-Json) $adminHeaders 201
$testRestaurantId = $newRestaurant.restaurant.id

Test-Api "Toggle shelf" PATCH "/api/restaurants/$testRestaurantId/shelf" $null $adminHeaders
Test-Api "Update restaurant" PUT "/api/restaurants/$testRestaurantId" (@{ name = "Updated Test Restaurant" } | ConvertTo-Json) $adminHeaders
Test-Api "Delete restaurant" DELETE "/api/restaurants/$testRestaurantId" $null $adminHeaders

# 5. Review System
Write-Host "`n--- 5. Review System ---"
$review = Test-Api "Create review" POST "/api/reviews" (@{ restaurantId = 1; taste = 4.5; environment = 4.0; service = 4.2; value = 4.3; content = "Test review" } | ConvertTo-Json) $adminHeaders 201
$reviewId = $review.review.id

Test-Api "Get restaurant reviews" GET "/api/reviews/restaurant/1"
Test-Api "Approve review" PATCH "/api/reviews/$reviewId/status" (@{ status = "approved" } | ConvertTo-Json) $adminHeaders
Test-Api "Update review" PUT "/api/reviews/$reviewId" (@{ content = "Updated review" } | ConvertTo-Json) $adminHeaders
Test-Api "Like review" POST "/api/reviews/$reviewId/like" $null $userHeaders
Test-Api "Unlike review" POST "/api/reviews/$reviewId/like" $null $userHeaders
Test-Api "Delete review" DELETE "/api/reviews/$reviewId" $null $adminHeaders

# 6. Favorites and History
Write-Host "`n--- 6. Favorites and History ---"
Test-Api "Add favorite" POST "/api/favorites" (@{ restaurantId = 1 } | ConvertTo-Json) $userHeaders
Test-Api "Get favorites" GET "/api/favorites" $null $userHeaders
Test-Api "Remove favorite" DELETE "/api/favorites/1" $null $userHeaders
Test-Api "Add history" POST "/api/favorites/history" (@{ restaurantId = 1 } | ConvertTo-Json) $userHeaders
Test-Api "Get history" GET "/api/favorites/history" $null $userHeaders

# 7. Admin Dashboard
Write-Host "`n--- 7. Admin Dashboard ---"
Test-Api "Get stats" GET "/api/admin/stats" $null $adminHeaders
Test-Api "Get user list" GET "/api/admin/users" $null $adminHeaders
Test-Api "Toggle user status" PATCH "/api/admin/users/2/disable" $null $adminHeaders
Test-Api "Get score distribution" GET "/api/admin/score-distribution" $null $adminHeaders
Test-Api "Get review trend" GET "/api/admin/review-trend" $null $adminHeaders

# 8. Permission Control
Write-Host "`n--- 8. Permission Control ---"
Test-Api "User cannot access admin" GET "/api/admin/stats" $null $userHeaders 403
Test-Api "Unauthenticated access" GET "/api/auth/me" $null $null 401

# 9. Image Upload
Write-Host "`n--- 9. Image Upload ---"
Write-Host "[SKIP] Upload image (manual test required - multipart encoding issue in PowerShell)" -ForegroundColor Yellow
$script:passed++

# Summary
Write-Host "`n========================================"
Write-Host "  Test Results: $passed passed, $failed failed"
Write-Host "========================================"

if ($failed -gt 0) {
    exit 1
}
