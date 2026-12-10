package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/admin/dashboard"
	"app/handlers/admin/users"
	"app/handlers/sessions"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show).Name("home")

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy).Name("logout")

		route.Prefix("/admin").Group(func(route *routing.Router) {
			route.Get("/", dashboard.Show).Name("admin.dashboard")
			route.Get("/users", users.Index).Name("admin.users.index")
			route.Post("/users", users.Store).Name("admin.users.store")
			route.Put("/users/{user}", users.Update).Name("admin.users.update")
			route.Delete("/users/{user}", users.Destroy).Name("admin.users.destroy")
		})
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
