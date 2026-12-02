const statistics = [
	{ label: 'Restaurants', value: '12' },
	{ label: 'Experience', value: '8' },
	{ label: 'Menu', value: '50+' },
	{ label: 'Clients', value: '200+' },
]

export default function Statistics() {
	return (
		<section className='static-frame' aria-label='Burak at a glance'>
			<dl className='info'>
				{statistics.map(({ label, value }) => (
					<div key={label} className='static-box'>
						<dt className='static-text'>{label}</dt>
						<dd className='static-num'>{value}</dd>
					</div>
				))}
			</dl>
		</section>
	)
}
