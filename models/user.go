package models

import (
	"context"
	"strconv"
	"time"

	"go.laravel.com/auth"
)

const (
	RoleUser  = "user"
	RoleAdmin = "admin"
)

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	Role            string     `json:"role" db:",default"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}

func (u *User) IsAdmin() bool {
	return u != nil && u.Role == RoleAdmin
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func AccessAdmin(_ context.Context, user *User) error {
	if !user.IsAdmin() {
		return auth.Deny("Administrator access is required.")
	}

	return nil
}

func DeleteUser(target *User) auth.Ability[User] {
	return func(_ context.Context, actor *User) error {
		if !actor.IsAdmin() {
			return auth.Deny("Administrator access is required.")
		}
		if actor.ID == target.ID {
			return auth.Deny("You cannot delete your own account.")
		}

		return nil
	}
}
