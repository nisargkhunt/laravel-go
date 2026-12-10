package dashboard

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.AccessAdmin); err != nil {
		return web.Fail(err)
	}

	totalUsers, err := model.Query[models.User]().Count(r)
	if err != nil {
		return web.Fail(err)
	}

	adminUsers, err := model.Query[models.User]().Where("role", "=", models.RoleAdmin).Count(r)
	if err != nil {
		return web.Fail(err)
	}

	verifiedUsers, err := model.Query[models.User]().WhereNotNull("email_verified_at").Count(r)
	if err != nil {
		return web.Fail(err)
	}

	recentUsers, err := model.Query[models.User]().Latest("id").Limit(5).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Admin/Dashboard", inertia.Props{
		"stats": inertia.Props{
			"totalUsers":    totalUsers,
			"adminUsers":    adminUsers,
			"verifiedUsers": verifiedUsers,
			"standardUsers": totalUsers - adminUsers,
		},
		"recentUsers": recentUsers,
	})
}
