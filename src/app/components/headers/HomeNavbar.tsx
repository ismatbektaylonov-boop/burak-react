import { Logout } from '@mui/icons-material'
import {
	Box,
	Button,
	Container,
	ListItemIcon,
	Menu,
	MenuItem,
	Stack,
} from '@mui/material'
import { NavLink } from 'react-router-dom'
import { serverApi } from '../../../lib/config'
import { CartItem } from '../../../lib/types/search'
import { useGlobals } from '../../hooks/useGlobals'
import Basket from './Basket'
import HomeBannerGallery from './HomeBannerGallery'

interface HomeNavbarProps {
	cartItems: CartItem[]
	onAdd: (item: CartItem) => void
	onRemove: (item: CartItem) => void
	onDelete: (item: CartItem) => void
	onDeleteAll: () => void
	setSignupOpen: (isOpen: boolean) => void
	setLoginOpen: (isOpen: boolean) => void
	handleLogoutClick: (e: React.MouseEvent<HTMLElement>) => void
	anChorEl: null | HTMLElement
	handleCloseLogout: () => void
	handleLogoutRequest: () => void
}

export default function HomeNavbar(props: HomeNavbarProps) {
	const {
		cartItems,
		onAdd,
		onRemove,
		onDelete,
		onDeleteAll,
		setLoginOpen,
		setSignupOpen,
		handleLogoutClick,
		anChorEl,
		handleCloseLogout,
		handleLogoutRequest,
	} = props
	const { authMember } = useGlobals()

	return (
		<header className='home-navbar'>
			<Container maxWidth={false} disableGutters className='navbar-container'>
				<Stack component='nav' aria-label='Main navigation' className='menu'>
					<Box>
						<NavLink exact to='/' aria-label='Burak home'>
							<img
								className='brand-logo'
								src='/icons/burak.svg'
								alt=''
							/>
						</NavLink>
					</Box>
					<Stack className='links'>
						<Box className={'hover-line'}>
							<NavLink exact activeClassName='underline' to='/'>
								Home
							</NavLink>
						</Box>
						<Box className={'hover-line'}>
							<NavLink activeClassName={'underline'} to='/products'>
								Products
							</NavLink>
						</Box>
						{authMember ? (
							<Box className={'hover-line'}>
								<NavLink activeClassName={'underline'} to='/orders'>
									Orders
								</NavLink>
							</Box>
						) : null}
						{authMember ? (
							<Box className={'hover-line'}>
								<NavLink activeClassName={'underline'} to='/member-page'>
									My Page
								</NavLink>
							</Box>
						) : null}
						<Box className={'hover-line'}>
							<NavLink activeClassName={'underline'} to='/help'>
								Help
							</NavLink>
						</Box>

						{/* BASKET */}
						<Basket
							cartItems={cartItems}
							onAdd={onAdd}
							onRemove={onRemove}
							onDelete={onDelete}
							onDeleteAll={onDeleteAll}
						/>

						{!authMember ? (
							<Box>
								<Button
									className='login-button'
									variant='contained'
									onClick={() => setLoginOpen(true)}
								>
									Login
								</Button>
							</Box>
						) : (
							<img
								style={{ width: '50px', height: '50px', borderRadius: '24px' }}
								src={
									authMember.memberImage
										? `${serverApi}/${authMember.memberImage}`
										: '/icons/default-user.svg'
								}
								alt='user'
								onClick={handleLogoutClick}
							/>
						)}
						<Menu
							anchorEl={anChorEl}
							id='account-menu'
							open={Boolean(anChorEl)}
							onClose={handleCloseLogout}
							onClick={handleCloseLogout}
							PaperProps={{
								elevation: 0,
								sx: {
									overflow: 'visible',
									filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
									mt: 1.5,
									'& .MuiAvatar-root': {
										width: 32,
										height: 32,
										ml: -0.5,
										mr: 1,
									},
									'&:before': {
										content: '""',
										display: 'block',
										position: 'absolute',
										top: 0,
										right: 14,
										width: 10,
										height: 10,
										bgcolor: 'background.paper',
										transform: 'translateY(-50%) rotate(45deg)',
										zIndex: 0,
									},
								},
							}}
							transformOrigin={{ horizontal: 'right', vertical: 'top' }}
							anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
						>
							<MenuItem onClick={handleLogoutRequest}>
								<ListItemIcon>
									<Logout fontSize='small' style={{ color: 'blue' }} />
								</ListItemIcon>
								Logout
							</MenuItem>
						</Menu>
					</Stack>
				</Stack>

				<Stack className='header-frame'>
					<Stack className='detail'>
						<h1 className='head-main-txt'>World’s Most Delicious Cuisine</h1>
						<p className='wel-txt'>The choice, not just a choice</p>
						<p className='service-txt'>24 hours Service</p>
						{!authMember && (
							<Button
								variant='contained'
								className='signup-button'
								onClick={() => setSignupOpen(true)}
							>
								Sign up
							</Button>
						)}
					</Stack>
					<img className='logo-img' src='/img/logo.webp' alt='CZN Burak Gurme' />
				</Stack>
			</Container>
			<HomeBannerGallery />
		</header>
	)
}
